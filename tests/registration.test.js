const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "registration.html"), "utf8");
const script = fs.readFileSync(path.join(root, "Scripts/registration.js"), "utf8");
const key = "puurfect-pets";

function openPage(saved) {
    const dom = new JSDOM(html, { url: "https://example.test/registration.html", runScripts: "outside-only" });
    if (saved !== undefined) dom.window.localStorage.setItem(key, saved);
    dom.window.confirm = () => true;
    dom.window.eval(script);
    return dom;
}

function fill(form, values = {}) {
    const defaults = { petName: "Rover", petAge: "4", petBreed: "Collie", petGender: "Male", petService: "Bath" };
    for (const [name, value] of Object.entries({ ...defaults, ...values })) form.elements[name].value = value;
}

test("registers once, updates both displays, resets the form and persists", () => {
    const dom = openPage();
    const { document, localStorage } = dom.window;
    const form = document.getElementById("petForm");
    fill(form);
    form.requestSubmit();
    form.requestSubmit();
    assert.equal(document.querySelectorAll("#registrationTable tr").length, 4);
    assert.equal(document.querySelectorAll("#petNames li").length, 4);
    assert.equal(document.querySelector("#registrationTable tr:last-child td").textContent, "4");
    assert.equal(form.elements.petName.value, "");
    assert.equal(JSON.parse(localStorage.getItem(key))[3].name, "Rover");
    const reloaded = openPage(localStorage.getItem(key));
    assert.equal(reloaded.window.document.querySelectorAll("#registrationTable tr").length, 4);
    assert.equal(reloaded.window.document.querySelector("#petNames li:last-child").textContent, "Rover");
    dom.window.close();
    reloaded.window.close();
});

test("rejects invalid and whitespace-only input", () => {
    const dom = openPage("[]");
    const { document, Event } = dom.window;
    const form = document.getElementById("petForm");
    for (const values of [
        { petName: "  " }, { petBreed: "  " }, { petAge: "-1" },
        { petAge: "1.5" }, { petAge: "" }, { petGender: "" }, { petService: "" }
    ]) {
        fill(form, values);
        form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        assert.equal(document.querySelectorAll("#registrationTable tr").length, 0);
        assert.match(document.getElementById("registrationStatus").textContent, /Enter a name/);
    }
    dom.window.close();
});

test("confirms deletion, renumbers both displays and persists it", () => {
    const dom = openPage();
    const { document, localStorage } = dom.window;
    dom.window.confirm = () => false;
    document.querySelector("#registrationTable button").click();
    assert.equal(document.querySelectorAll("#registrationTable tr").length, 3);
    dom.window.confirm = () => true;
    document.querySelector("#registrationTable button").click();
    assert.equal(document.querySelectorAll("#registrationTable tr").length, 2);
    assert.equal(document.querySelector("#registrationTable tr td").textContent, "1");
    assert.equal(document.querySelector("#petNames li").textContent, "Buddy");
    const reloaded = openPage(localStorage.getItem(key));
    assert.equal(reloaded.window.document.querySelector("#petNames li").textContent, "Buddy");
    dom.window.close();
    reloaded.window.close();
});

test("renders markup as text, not HTML", () => {
    const dom = openPage("[]");
    const { document } = dom.window;
    const form = document.getElementById("petForm");
    fill(form, { petName: '<img src=x onerror=alert(1)>', petBreed: "<b>Breed</b>" });
    form.requestSubmit();
    assert.equal(document.querySelector("#petNames li").textContent, '<img src=x onerror=alert(1)>');
    assert.equal(document.querySelector("#registrationTable img"), null);
    assert.equal(document.querySelector("#registrationTable b"), null);
    dom.window.close();
});

test("handles corrupt, malformed and inaccessible storage", () => {
    for (const saved of ["{", "{}", '[{"name":"bad"}]']) {
        const dom = openPage(saved);
        assert.equal(dom.window.document.querySelectorAll("#registrationTable tr").length, 0);
        assert.match(dom.window.document.getElementById("registrationStatus").textContent, /could not be loaded/);
        dom.window.close();
    }
    const dom = openPage("[]");
    const { document, Storage } = dom.window;
    Storage.prototype.setItem = () => { throw new Error("unavailable"); };
    const form = document.getElementById("petForm");
    fill(form);
    form.requestSubmit();
    assert.equal(document.querySelectorAll("#registrationTable tr").length, 1);
    assert.match(document.getElementById("registrationStatus").textContent, /could not be saved/);
    dom.window.close();
});

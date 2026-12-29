const petForm = document.getElementById("petForm");
const petTable = document.getElementById("registrationTable");
const petNames = document.getElementById("petNames");
const statusMessage = document.getElementById("registrationStatus");
const storageKey = "puurfect-pets";
const genders = ["Male", "Female"];
const services = ["Grooming", "Bath", "Nail Trim", "Full Grooming", "Bath and Trim"];
const samplePets = [
    { name: "Whiskers", age: 3, breed: "Persian Cat", gender: "Female", service: "Grooming" },
    { name: "Buddy", age: 5, breed: "Golden Retriever", gender: "Male", service: "Bath" },
    { name: "Mittens", age: 2, breed: "Tabby Cat", gender: "Female", service: "Nail Trim" }
];

function validPet(pet) {
    return pet && typeof pet === "object" &&
        typeof pet.name === "string" && pet.name.trim().length > 0 && pet.name.length <= 100 &&
        typeof pet.breed === "string" && pet.breed.trim().length > 0 && pet.breed.length <= 100 &&
        Number.isSafeInteger(pet.age) && pet.age >= 0 &&
        genders.includes(pet.gender) && services.includes(pet.service);
}

function showStatus(message, isError = false) {
    statusMessage.textContent = message;
    statusMessage.className = isError ? "text-danger" : "text-success";
}

function loadPets() {
    try {
        const saved = localStorage.getItem(storageKey);
        if (saved === null) return samplePets.map(pet => ({ ...pet }));
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed) || !parsed.every(validPet)) {
            throw new Error("Invalid saved data");
        }
        return parsed;
    } catch {
        showStatus("Saved pets could not be loaded. You can continue with an empty list.", true);
        return [];
    }
}

let petsList = loadPets();

function savePets() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(petsList));
        return true;
    } catch {
        return false;
    }
}

function displayPets() {
    petTable.replaceChildren();
    petNames.replaceChildren();
    if (!petsList.length) {
        petNames.textContent = "No pets registered yet.";
        return;
    }
    const list = document.createElement("ol");
    petsList.forEach((pet, index) => {
        const item = document.createElement("li");
        item.textContent = pet.name;
        list.appendChild(item);

        const row = document.createElement("tr");
        [index + 1, pet.name, pet.age, pet.breed, pet.gender, pet.service].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });
        const cell = document.createElement("td");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-danger";
        button.textContent = "Delete";
        button.setAttribute("aria-label", `Delete ${pet.name}`);
        button.addEventListener("click", () => deletePet(index));
        cell.appendChild(button);
        row.appendChild(cell);
        petTable.appendChild(row);
    });
    petNames.appendChild(list);
}

function deletePet(index) {
    if (!petsList[index] || !window.confirm(`Delete ${petsList[index].name}?`)) return;
    petsList.splice(index, 1);
    const saved = savePets();
    displayPets();
    showStatus(saved ? "Pet deleted." : "Pet deleted, but changes could not be saved in this browser.", !saved);
}

petForm.addEventListener("submit", event => {
    event.preventDefault();
    const ageValue = petForm.elements.petAge.value.trim();
    const pet = {
        name: petForm.elements.petName.value.trim(),
        age: ageValue === "" ? NaN : Number(ageValue),
        breed: petForm.elements.petBreed.value.trim(),
        gender: petForm.elements.petGender.value,
        service: petForm.elements.petService.value
    };
    if (!validPet(pet)) {
        showStatus("Enter a name and breed, a non-negative whole-number age, and select a gender and service.", true);
        return;
    }
    petsList.push(pet);
    const saved = savePets();
    displayPets();
    petForm.reset();
    showStatus(saved ? "Pet registered successfully." : "Pet registered, but changes could not be saved in this browser.", !saved);
});

displayPets();

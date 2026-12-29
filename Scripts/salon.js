
let salon = {
    name: "Puurfect Pet Salon",
    hours: {
        open: "9:00 AM",
        close: "5:00 PM"
    },
    phone: "(555) 123-4567",
    address: {
        street: "123 Grooming Street",
        city: "Pet City",
        state: "Virginia",
        zip: "23185"
    }
};


function displaySalonInfo() {
    let salonInfoDiv = document.getElementById("salonInfo");
    
    let salonHours = document.createElement("p");
    salonHours.className = "lead text-center text-muted mb-3";
    salonHours.textContent = `Hours: ${salon.hours.open} to ${salon.hours.close}`;
    salonInfoDiv.appendChild(salonHours);
    
    let salonPhone = document.createElement("p");
    salonPhone.className = "lead text-center text-muted mb-3";
    salonPhone.textContent = `Phone: ${salon.phone}`;
    salonInfoDiv.appendChild(salonPhone);
    
    let salonAddress = document.createElement("p");
    salonAddress.className = "lead text-center text-muted mb-0";
    salonAddress.textContent = `Address: ${salon.address.street}, ${salon.address.city}, ${salon.address.state} ${salon.address.zip}`;
    salonInfoDiv.appendChild(salonAddress);
}

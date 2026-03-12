let allCars = [];
let currentCars = [];

document.addEventListener('DOMContentLoaded', function () {
    fetch('header.html')
        .then(res => res.text())
        .then(html => {
            document.getElementById('header').innerHTML = html;
            afterHeaderLoaded();
        });

    fetch('cars.json')
        .then(res => res.json())
        .then(data => {
            allCars = data.cars;
            currentCars = data.cars;
            renderCarGrid(allCars);
        });
});

function afterHeaderLoaded() {
    const searchBar = document.getElementById('search-bar');
    const searchBtn = document.getElementById('search-btn');
    const typeSelect = document.getElementById('filter-type');
    const brandSelect = document.getElementById('filter-brand');
    const suggestionsBox = document.getElementById('search-suggestions');

    searchBar.addEventListener('input', function () {
        const value = this.value.trim().toLowerCase();
        if (!value) {
            suggestionsBox.classList.remove('show');
            renderCarGrid(applyFilter(allCars));
            return;
        }
        let suggestions = [];
        allCars.forEach(car => {
            if (car.brand.toLowerCase().includes(value)) {
                suggestions.push({
                    main: car.brand,
                    sub: car.model,
                    type: car.type
                });
            }

            if (car.model.toLowerCase().includes(value)) {
                suggestions.push({
                    main: car.model,
                    sub: car.brand,
                    type: car.type
                });
            }

            if (car.type.toLowerCase().includes(value)) {
                suggestions.push({
                    main: car.type,
                    sub: `${car.brand} ${car.model}`,
                    type: car.type
                });
            }

            if (car.description) {
                const descWords = car.description.toLowerCase().split(/\W+/);
                if (descWords.some(word => word && word.includes(value))) {
                    suggestions.push({
                        main: car.description,
                        sub: `${car.brand} ${car.model}`,
                        type: car.type
                    });
                }
            }
        });

        suggestions = suggestions.filter((item, idx, arr) =>
            arr.findIndex(t =>
                t.main === item.main && t.sub === item.sub && t.type === item.type
            ) === idx
        ).slice(0, 8);

        renderSearchSuggestions(suggestions, suggestionsBox, value);
    });

    suggestionsBox.addEventListener('click', function (e) {
        let item = e.target.closest('.suggestion-item');
        if (item) {
            const main = item.dataset.main;
            searchBar.value = main;
            suggestionsBox.classList.remove('show');
            triggerCarSearch();
        }
    });

    searchBar.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
            suggestionsBox.classList.remove('show');
            triggerCarSearch();
        }
    });

    searchBtn.addEventListener('click', function () {
        triggerCarSearch();
    });

    typeSelect.addEventListener('change', triggerCarSearch);
    brandSelect.addEventListener('change', triggerCarSearch);

    const logo = document.getElementById('logo');
    if (logo) {
        logo.addEventListener('click', function () {
            document.getElementById('search-bar').value = "";
            document.getElementById('filter-type').value = "";
            document.getElementById('filter-brand').value = "";
            renderCarGrid(allCars);
        });
    }

    const reservationIcon = document.getElementById('reservation-icon');
    if (reservationIcon) {
        reservationIcon.addEventListener('click', function () {
            window.location.href = 'reservation.html';
        });
    }
}

function renderSearchSuggestions(suggestions, box, inputVal = "") {
    box.innerHTML = '';
    if (!suggestions.length) {
        const noResult = document.createElement('div');
        noResult.className = 'suggestion-item';
        noResult.textContent = 'No results found';
        box.appendChild(noResult);
    } else {
        suggestions.forEach(item => {
            const div = document.createElement('div');
            div.className = 'suggestion-item';
            div.dataset.main = item.main;
            div.innerHTML =
                `<span>${highlight(item.main, inputVal)}</span>
                 <span class="suggestion-sub" style="float:right;color:#888;font-size:0.98em;">${item.sub ? highlight(item.sub, inputVal) : ""} ${item.type ? `<span style="color:#3498db;margin-left:8px;">${item.type}</span>` : ""}</span>`;
            box.appendChild(div);
        });
    }
    box.classList.add('show');
}

function highlight(text, key) {
    if (!key) return text;
    return text.replace(new RegExp(key, "ig"), (m) => `<b style="color:#2980b9">${m}</b>`);
}

function applyFilter(list) {
    const type = (document.getElementById('filter-type') || {}).value || "";
    const brand = (document.getElementById('filter-brand') || {}).value || "";
    return list.filter(car => {
        return (!type || car.type === type)
            && (!brand || car.brand === brand);
    });
}

function triggerCarSearch() {
    const keyword = (document.getElementById('search-bar').value || "").trim().toLowerCase();
    let cars = allCars;
    if (keyword) {
        cars = cars.filter(car => {
            if (
                car.type.toLowerCase().includes(keyword) ||
                car.brand.toLowerCase().includes(keyword) ||
                car.model.toLowerCase().includes(keyword)
            ) {
                return true;
            }

            if (car.description) {
                const words = car.description.toLowerCase().split(/\W+/);
                return words.some(w => w && w.includes(keyword));
            }
            return false;
        });
    }
    cars = applyFilter(cars);
    renderCarGrid(cars);
    currentCars = cars;
}

function renderCarGrid(cars) {
    const carGrid = document.getElementById('car-grid');
    carGrid.innerHTML = "";
    if (!cars || cars.length === 0) {
        carGrid.innerHTML = `<div style="padding:40px;text-align:center;">No vehicles found.</div>`;
        return;
    }
    cars.forEach(car => {
        const card = document.createElement('div');
        card.className = 'car-card';
        card.innerHTML = `
            <div class="car-image">
                <img src="${car.image}" alt="${car.brand} ${car.model}">
            </div>
            <div class="car-info">
                <h3 class="car-title">
                    <span class="brand">${car.brand}</span>
                    <span class="model">${car.model}</span>
                </h3>
                <div class="car-details">
                    <span>Type: ${car.type}</span>
                    <span>Year: ${car.year}</span>
                    <span>Mileage: ${car.mileage.toLocaleString()} km</span>
                    <span>Fuel: ${car.fuelType}</span>
                    <span style="color:#555;">${car.description || ""}</span>
                </div>
                <div class="car-price">$${car.pricePerDay}/day</div>
                <div class="car-availability ${car.available ? 'available' : 'unavailable'}">
                    ${car.available ? 'Available' : 'Unavailable'}
                </div>
                <div class="car-stock" style="margin:8px 0;font-weight:600;">
                    <span style="color:#2176d2;">Stock: ${car.availableCount || 0}</span>
                </div>
                <button class="rent-btn" ${!car.available || (car.availableCount === 0) ? 'disabled' : ''} data-vin="${car.vin}">
                    ${(car.available && car.availableCount > 0) ? 'Rent Now' : 'Not Available'}
                </button>
            </div>
        `;
        carGrid.appendChild(card);

        const rentBtn = card.querySelector('.rent-btn');
        if (car.available && car.availableCount > 0) {
            rentBtn.addEventListener('click', function () {
                localStorage.setItem('lastCar', JSON.stringify(car));
                window.location.href = 'reservation.html';
            });
        }
    });
}

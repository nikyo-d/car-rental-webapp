document.addEventListener('DOMContentLoaded', function () {
  const main = document.getElementById('reservation-main');
  const lastCar = localStorage.getItem('lastCar');
  if (!lastCar) {
    main.innerHTML = `
      <div class="reservation-empty-tip">
        <b>No reservation in progress.</b><br><br>
        Please <a href="index.html" style="color:#2176d2;text-decoration:underline;">browse cars</a> and click <b>Rent Now</b> to start your reservation.
      </div>
    `;
    return;
  }
  const car = JSON.parse(lastCar);
  if (!car.available || car.availableCount <= 0) {
    main.innerHTML = `
      <div class="reservation-empty-tip">
        <b>This car is currently unavailable.</b><br><br>
        Please <a href="index.html" style="color:#2176d2;text-decoration:underline;">choose another car</a>.
      </div>
    `;
    return;
  }

  main.innerHTML = `
    <div class="reservation-car-card">
      <img src="${car.image}" class="reservation-car-img" alt="${car.brand} ${car.model}">
      <div class="reservation-car-title">
        <span class="brand">${car.brand}</span>
        <span class="model">${car.model}</span>
      </div>
      <div class="reservation-car-info">
        <span>Type: ${car.type}</span>
        <span>Year: ${car.year}</span>
        <span>Mileage: ${car.mileage.toLocaleString()} km</span>
        <span>Fuel: ${car.fuelType}</span>
      </div>
      <div class="reservation-car-desc">${car.description || ""}</div>
      <div class="reservation-car-price">$${car.pricePerDay}/day</div>
      <div style="margin-top:8px;font-weight:600;color:#2176d2;">
        Stock: ${car.availableCount}
      </div>
    </div>
    <section class="reservation-form-section">
      <form class="reservation-form" id="reservation-form" autocomplete="off">
        <div class="form-row-2col">
          <div class="form-group">
            <label for="pickup-date">Pick-up date</label>
            <input type="date" id="pickup-date" required>
            <div class="input-feedback" id="pickup-date-feedback"></div>
          </div>
          <div class="form-group">
            <label for="pickup-time">Pick-up time</label>
            <select id="pickup-time">${genTimeOptions("6:30")}</select>
          </div>
        </div>
        <div class="form-row-2col">
          <div class="form-group">
            <label for="return-date">Return date</label>
            <input type="date" id="return-date" required>
            <div class="input-feedback" id="return-date-feedback"></div>
          </div>
          <div class="form-group">
            <label for="return-time">Return time</label>
            <select id="return-time">${genTimeOptions("6:30")}</select>
          </div>
        </div>
        <div class="form-group">
          <label for="quantity">Quantity</label>
          <input id="quantity" type="number" min="1" max="${car.availableCount}" value="1" style="width:80px;display:inline-block;text-align:center;">
          <span style="color:#2176d2;font-size:1rem;"> (${car.availableCount} in stock)</span>
          <div class="input-feedback" id="quantity-feedback"></div>
        </div>
        <div class="total-price" id="total-price"></div>
        <div class="reservation-form-title">Who will drive?</div>
        <div class="form-group">
          <label for="name">Name</label>
          <input id="name" autocomplete="off" required>
          <div class="input-eg">eg. John Smith</div>
          <div class="input-feedback" id="name-feedback"></div>
        </div>
        <div class="form-group">
          <label for="phone">Phone</label>
          <input id="phone" autocomplete="off" required>
          <div class="input-eg">eg. 0412345678 or +61412345678</div>
          <div class="input-feedback" id="phone-feedback"></div>
        </div>
        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" autocomplete="off" required>
          <div class="input-eg">eg. example@email.com</div>
          <div class="input-feedback" id="email-feedback"></div>
        </div>
        <div class="form-group">
          <label for="license">Driver's License</label>
          <input id="license" autocomplete="off" required>
          <div class="input-eg">eg. N1234567</div>
          <div class="input-feedback" id="license-feedback"></div>
        </div>
        <div class="reservation-btns">
          <button type="button" id="back-btn" class="btn-back enabled">Back</button>
          <button type="submit" id="submit-btn" disabled>Submit</button>
          <button type="button" id="cancel-btn" class="btn-cancel enabled">Cancel</button>
        </div>
      </form>
    </section>
  `;

  const draft = JSON.parse(localStorage.getItem('ozcar_reservation_draft') || '{}');
  ['name','phone','email','license','pickup-date','pickup-time','return-date','return-time','quantity'].forEach(id => {
    if (draft[id]) document.getElementById(id).value = draft[id];
  });

  const today = new Date();
  const minDate = today.toISOString().split('T')[0];
  document.getElementById('pickup-date').min = minDate;
  document.getElementById('return-date').min = minDate;

  const touched = {
    name: false, phone: false, email: false, license: false,
    "pickup-date": false, "return-date": false, "quantity": false
  };

  ['name','phone','email','license','pickup-date','return-date','quantity'].forEach(id => {
    const input = document.getElementById(id);
    input.addEventListener('input', () => {
      touched[id] = true;
      validateForm(car.pricePerDay, car.availableCount, touched);
      saveDraft();
    });
    input.addEventListener('blur', () => {
      touched[id] = true;
      validateForm(car.pricePerDay, car.availableCount, touched);
    });
  });

  ['pickup-time', 'return-time'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      validateForm(car.pricePerDay, car.availableCount, touched);
      saveDraft();
    });
  });

  document.getElementById('back-btn').onclick = function() {
    window.history.length > 1 ? window.history.back() : window.location.href = "index.html";
  };
  document.getElementById('cancel-btn').onclick = function() {
    localStorage.removeItem('ozcar_reservation_draft');
    localStorage.removeItem('lastCar');
    window.location.href = "index.html";
  };

  document.getElementById('reservation-form').onsubmit = function(e) {
    e.preventDefault();

    const quantity = Number(document.getElementById('quantity').value) || 1;
    const order = {
      car: car,
      quantity: quantity,
      customer: {
        name: document.getElementById('name').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        email: document.getElementById('email').value.trim(),
        license: document.getElementById('license').value.trim()
      },
      rental: {
        pickDate: document.getElementById('pickup-date').value,
        pickTime: document.getElementById('pickup-time').value,
        returnDate: document.getElementById('return-date').value,
        returnTime: document.getElementById('return-time').value,
        totalPrice: document.getElementById('total-price').getAttribute('data-raw') || document.getElementById('total-price').textContent.replace(/[^0-9]/g,'')
      },
      status: "pending", 
      orderTime: new Date().toISOString()
    };

    localStorage.setItem('ozcar_order_confirm', JSON.stringify(order));
    let orders = JSON.parse(localStorage.getItem('ozcar_orders') || '[]');
    orders.push(order);
    localStorage.setItem('ozcar_orders', JSON.stringify(orders));
    localStorage.setItem('ozcar_last_order_idx', (orders.length - 1).toString());

    localStorage.removeItem('ozcar_reservation_draft');
    window.location.href = "order_confirmation.html";
};


  validateForm(car.pricePerDay, car.availableCount, touched);

  function validateForm(pricePerDay, availableCount, touched) {
    let ok = true;
    const name = document.getElementById('name').value.trim();
    if (!/^[A-Za-z\s]{2,30}$/.test(name)) {
      setError('name', touched.name ? "Please enter a valid name (letters only, 2-30 chars)." : "");
      ok = false;
    } else setError('name', "");

    const phone = document.getElementById('phone').value.trim();
    if (!/^(\+61|0)?4\d{8}$/.test(phone)) {
      setError('phone', touched.phone ? "Invalid AU mobile (should start with 04 or +614)." : "");
      ok = false;
    } else setError('phone', "");

    const email = document.getElementById('email').value.trim();
    if (!/^[\w\-\.]+@[\w\-]+\.[\w\-]+$/.test(email)) {
      setError('email', touched.email ? "Invalid email address." : "");
      ok = false;
    } else setError('email', "");

    const license = document.getElementById('license').value.trim();
    if (!/^[A-Za-z0-9]{6,20}$/.test(license)) {
      setError('license', touched.license ? "Invalid license number." : "");
      ok = false;
    } else setError('license', "");

    const pickDate = document.getElementById('pickup-date').value;
    const pickTime = document.getElementById('pickup-time').value;
    const retDate = document.getElementById('return-date').value;
    const retTime = document.getElementById('return-time').value;

    let dateError = "";
    if (!pickDate) {
      dateError = touched["pickup-date"] ? "Please select a pick-up date." : "";
      ok = false;
    }
    setError('pickup-date', dateError);

    let returnDateError = "";
    if (!retDate) {
      returnDateError = touched["return-date"] ? "Please select a return date." : "";
      ok = false;
    } else if (pickDate && retDate && new Date(pickDate) > new Date(retDate)) {
      returnDateError = touched["return-date"] ? "Return date must be after pick-up date." : "";
      ok = false;
    }
    setError('return-date', returnDateError);

    const qty = parseInt(document.getElementById('quantity').value, 10);
    if (isNaN(qty) || qty < 1) {
      setError('quantity', touched.quantity ? "Must reserve at least 1 car." : "");
      ok = false;
    } else if (qty > availableCount) {
      setError('quantity', touched.quantity ? `Cannot reserve more than ${availableCount} cars.` : "");
      ok = false;
    } else setError('quantity', "");

    let days = 1;
    if (pickDate && retDate && pickTime && retTime && pickDate <= retDate) {
      const pickDT = new Date(pickDate + ' ' + convertTo24Hour(pickTime));
      const retDT = new Date(retDate + ' ' + convertTo24Hour(retTime));
      let hours = (retDT - pickDT) / (1000 * 60 * 60);
      if (hours > 0) {
        days = Math.ceil(hours / 24);
      } else {
        days = 1;
      }
    }
    document.getElementById('total-price').innerHTML = `Total: $${days * pricePerDay * Math.max(1, qty)}`;

    const btn = document.getElementById('submit-btn');
    if (
      /^[A-Za-z\s]{2,30}$/.test(name) &&
      /^(\+61|0)?4\d{8}$/.test(phone) &&
      /^[\w\-\.]+@[\w\-]+\.[\w\-]+$/.test(email) &&
      /^[A-Za-z0-9]{6,20}$/.test(license) &&
      pickDate && retDate && pickTime && retTime && new Date(pickDate) <= new Date(retDate) &&
      qty >= 1 && qty <= availableCount
    ) {
      btn.disabled = false;
      btn.classList.add('enabled');
    } else {
      btn.disabled = true;
      btn.classList.remove('enabled');
    }
  }

  function setError(field, msg) {
    const el = document.getElementById(field + '-feedback');
    el.textContent = msg || '';
    if (msg) el.classList.add('error');
    else el.classList.remove('error');
  }

  function saveDraft() {
    const data = {};
    ['name','phone','email','license','pickup-date','pickup-time','return-date','return-time','quantity'].forEach(id => {
      data[id] = document.getElementById(id).value;
    });
    localStorage.setItem('ozcar_reservation_draft', JSON.stringify(data));
  }

  function genTimeOptions(start="6:30") {
    let html = "";
    let t = new Date(0,0,0,6,30); 
    for (let i = 0; i < 32; i++) {
      let h = t.getHours(), m = t.getMinutes();
      let ampm = h < 12 ? "AM" : "PM";
      let showH = h%12 === 0 ? 12 : h%12;
      let time = `${showH}:${m.toString().padStart(2,'0')} ${ampm}`;
      html += `<option>${time}</option>`;
      t.setMinutes(t.getMinutes() + 30);
    }
    return html;
  }
  function convertTo24Hour(tstr) {
    let [h, minampm] = tstr.split(":");
    let [m, ampm] = minampm.split(" ");
    h = parseInt(h, 10);
    m = parseInt(m, 10);
    if (ampm === "PM" && h !== 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;
    return h.toString().padStart(2, "0") + ":" + m.toString().padStart(2, "0") + ":00";
  }
});

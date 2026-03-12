document.addEventListener('DOMContentLoaded', function () {
  const main = document.getElementById('order-confirmation-main');
  const confirmOrder = JSON.parse(localStorage.getItem('ozcar_orders') || '[]');
  const lastIdx = Number(localStorage.getItem('ozcar_last_order_idx') || '-1');
  const order = (lastIdx >= 0 && confirmOrder[lastIdx]) ? confirmOrder[lastIdx] : null;

  if (!order || !order.car || !order.customer) {
      main.innerHTML = `
          <div class="order-empty-tip">
              <b>No order to confirm.</b><br><br>
              Please <a href="index.html" style="color:#2176d2;text-decoration:underline;">start a new reservation</a>.
          </div>
      `;
      return;
  }

  const car = order.car;
  const customer = order.customer;
  const rental = order.rental;
  const quantity = order.quantity || 1;
  const totalPrice = rental.totalPrice;
  const imgHTML = car.image ? `<img src="${car.image}" class="order-car-img" alt="${car.brand} ${car.model}">` : '';

  main.innerHTML = `
    <div class="order-confirm-card">
      <div class="order-title">Please confirm your order</div>
      <div class="order-car-info">
        ${imgHTML}
        <div class="order-car-title">${car.brand} <span style="color:#2176d2;">${car.model}</span></div>
        <div class="order-car-meta">
          Type: ${car.type} | Year: ${car.year} | Fuel: ${car.fuelType}
        </div>
      </div>
      <div class="order-summary">
        <div><b>Renter:</b> ${customer.name}</div>
        <div><b>Phone:</b> ${customer.phone}</div>
        <div><b>Email:</b> ${customer.email}</div>
        <div><b>License:</b> ${customer.license}</div>
        <div><b>Rental:</b> ${rental.pickDate} ${rental.pickTime} → ${rental.returnDate} ${rental.returnTime}</div>
        <div><b>Quantity:</b> ${quantity}</div>
        <div><b>Total:</b> $${totalPrice}</div>
      </div>
      <div class="order-btns">
        <button id="confirm-btn" class="btn-confirm enabled">Confirm Order</button>
        <button id="cancel-btn" class="btn-cancel enabled">Cancel</button>
      </div>
      <div id="order-feedback" class="order-feedback"></div>
    </div>
  `;

  document.getElementById('cancel-btn').onclick = function () {
      localStorage.removeItem('ozcar_last_order_idx');
      localStorage.removeItem('lastCar');
      window.location.href = 'index.html';
  };

  document.getElementById('confirm-btn').onclick = function () {
      document.getElementById('confirm-btn').disabled = true;
      document.getElementById('cancel-btn').disabled = true;

      const orderData = {
          carVin: car.vin,
          quantity: quantity,
          customer: customer,
          rental: rental
      };

      console.log(orderData);
      fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData)
      })
      .then(res => res.json())
      .then(data => {
          if (data.success) {
              document.getElementById('order-modal-mask').classList.add('active');
              document.getElementById('order-modal-popup').classList.add('active');

              localStorage.removeItem('ozcar_last_order_idx');
              localStorage.removeItem('lastCar');
          } else {
              document.getElementById('order-feedback').innerHTML =
                `<span style="color:#e53935;font-weight:bold;">Order failed: ${data.message || 'Unknown error.'}</span>`;
              document.getElementById('confirm-btn').disabled = false;
              document.getElementById('cancel-btn').disabled = false;
          }
      })
      .catch(err => {
          document.getElementById('order-feedback').innerHTML =
              `<span style="color:#e53935;font-weight:bold;">Network error: ${err.message}</span>`;
          document.getElementById('confirm-btn').disabled = false;
          document.getElementById('cancel-btn').disabled = false;
      });
  };
  document.getElementById('modal-back-btn').onclick = function() {
      window.location.href = 'index.html';
  };
});

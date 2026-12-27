import React from 'react';

function BillBreakdown({ invoice, onTogglePaid }) {
  const isPaid = invoice.paymentStatus === 'MARKED_AS_PAID';

  return (
    <div className="card summary-card">
      <div className="card-title-row">
        <div>
          <h3>{invoice.studentName}</h3>
          <p className="muted-small">{invoice.hostelName} • Order #{invoice.orderId}</p>
        </div>
        <span className={`order-status ${isPaid ? 'delivered' : 'pending'}`}>
          {invoice.paymentStatus}
        </span>
      </div>

      <hr className="divider" />

      {invoice.items.map((item) => (
        <div key={item.id} className="summary-row">
          <span>{item.quantity}× {item.foodItem.name}</span>
          <span>₹{Number(item.lineTotal).toFixed(2)}</span>
        </div>
      ))}

      <hr className="divider" />

      <div className="summary-row">
        <span>Individual Subtotal</span>
        <span>₹{Number(invoice.subtotal).toFixed(2)}</span>
      </div>
      <div className="summary-row discount-text">
        <span>Discount Share</span>
        <span>−₹{Number(invoice.discountShare).toFixed(2)}</span>
      </div>
      <div className="summary-row total-row">
        <span>Final Amount Due</span>
        <span>₹{Number(invoice.finalAmountDue).toFixed(2)}</span>
      </div>

      <button
        type="button"
        className={`btn ${isPaid ? 'btn-secondary' : 'btn-primary'} btn-sm`}
        style={{ marginTop: 10 }}
        onClick={() => onTogglePaid(invoice.userId, isPaid ? 'PENDING' : 'MARKED_AS_PAID')}
      >
        {isPaid ? 'Demo: Mark as Pending' : 'Demo: Mark as Paid'}
      </button>
    </div>
  );
}

export default BillBreakdown;

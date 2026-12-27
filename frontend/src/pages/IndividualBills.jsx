import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchIndividualBills, markStudentPaymentStatus } from '../services/orderService';
import BillBreakdown from '../components/BillBreakdown';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

function IndividualBills() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadBills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  async function loadBills() {
    setLoading(true);
    setError('');
    try {
      const result = await fetchIndividualBills(id, user?.id);
      setData(result);
    } catch {
      setError('Could not load individual invoices for this order.');
    } finally {
      setLoading(false);
    }
  }

  async function handleTogglePaid(studentId, nextStatus) {
    setError('');
    try {
      await markStudentPaymentStatus(id, studentId, nextStatus);
      loadBills();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update payment status.');
    }
  }

  if (loading) return <Loading message="Generating individual bills..." />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const { order, invoices } = data;

  return (
    <div className="page-stack">
      <Link to={`/orders/${order.id}`} className="muted-link">
        ← Back to Order #{order.id}
      </Link>

      <div className="section-header">
        <div>
          <h1>Individual Bills • Order #{order.id}</h1>
          <p>
            {order.restaurant.name} • Combined Total: ₹{Number(order.finalAmount).toFixed(2)}
            {' '}(Discount: ₹{Number(order.discountAmount).toFixed(2)})
          </p>
        </div>
      </div>

      <div className="alert-success">
        Demo Notice: "Mark as Paid" only updates the status in MySQL. No real money is processed.
      </div>

      <div className="card-grid">
        {invoices.map((invoice) => (
          <BillBreakdown
            key={invoice.userId}
            invoice={invoice}
            onTogglePaid={handleTogglePaid}
          />
        ))}
      </div>
    </div>
  );
}

export default IndividualBills;

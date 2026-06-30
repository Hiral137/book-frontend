import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart } from '../redux/slices/cartSlice';
import { ordersAPI } from '../services/apiServices';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { items } = useSelector((s) => s.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [deliveryMethod, setDeliveryMethod] = useState('meet_in_person');
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({ street: '', city: '', state: '', pincode: '', phone: '' });
  const [meetupLocation, setMeetupLocation] = useState('');

  const subtotal = items.reduce((sum, item) => sum + item.sellingPrice, 0);
  const deliveryFee = deliveryMethod === 'courier' ? 50 : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setLoading(true);
    try {
      const { data } = await ordersAPI.create({
        bookIds: items.map((i) => i._id),
        deliveryMethod,
        deliveryAddress: deliveryMethod === 'courier' ? address : undefined,
        meetupLocation: deliveryMethod === 'meet_in_person' ? meetupLocation : undefined,
      });

      // Razorpay integration
      if (window.Razorpay && data.payment.key !== 'rzp_test_mock') {
        const options = {
          key: data.payment.key,
          amount: data.payment.amount * 100,
          currency: 'INR',
          name: 'BookBridge',
          description: `Order ${data.order.orderNumber}`,
          order_id: data.payment.razorpayOrderId,
          handler: async (response) => {
            await ordersAPI.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentId: data.payment.paymentId,
            });
            dispatch(clearCart());
            toast.success('Payment successful!');
            navigate(`/orders/${data.order._id}`);
          },
        };
        new window.Razorpay(options).open();
      } else {
        // Mock payment for development
        await ordersAPI.verifyPayment({
          razorpayOrderId: data.payment.razorpayOrderId,
          razorpayPaymentId: 'pay_mock',
          razorpaySignature: 'mock_sig',
          paymentId: data.payment.paymentId,
        });
        dispatch(clearCart());
        toast.success('Order placed successfully!');
        navigate(`/orders/${data.order._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 text-lg">Your cart is empty</p>
        <button onClick={() => navigate('/marketplace')} className="btn-primary mt-4">Browse Books</button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      <div className="card p-6 mb-6">
        <h3 className="font-semibold mb-4">Order Summary</h3>
        {items.map((item) => (
          <div key={item._id} className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
            <span>{item.title}</span>
            <span>₹{item.sellingPrice}</span>
          </div>
        ))}
        <div className="flex justify-between py-2 mt-2">
          <span>Delivery</span>
          <span>{deliveryFee ? `₹${deliveryFee}` : 'Free'}</span>
        </div>
        <div className="flex justify-between py-2 font-bold text-lg">
          <span>Total</span>
          <span className="text-primary-600">₹{total}</span>
        </div>
      </div>

      <div className="card p-6 mb-6">
        <h3 className="font-semibold mb-4">Delivery Method</h3>
        <div className="space-y-3">
          <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:border-primary-500">
            <input type="radio" name="delivery" checked={deliveryMethod === 'meet_in_person'} onChange={() => setDeliveryMethod('meet_in_person')} />
            <div><p className="font-medium">Meet in Person</p><p className="text-sm text-gray-500">Free • Meet on campus</p></div>
          </label>
          <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:border-primary-500">
            <input type="radio" name="delivery" checked={deliveryMethod === 'courier'} onChange={() => setDeliveryMethod('courier')} />
            <div><p className="font-medium">Courier Delivery</p><p className="text-sm text-gray-500">₹50 • 3-5 business days</p></div>
          </label>
        </div>

        {deliveryMethod === 'meet_in_person' ? (
          <div className="mt-4">
            <label className="text-sm font-medium">Meetup Location</label>
            <input className="input-field mt-1" value={meetupLocation} onChange={(e) => setMeetupLocation(e.target.value)} placeholder="e.g. College Library, Main Gate" />
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3">
            {['street', 'city', 'state', 'pincode', 'phone'].map((f) => (
              <div key={f} className={f === 'street' ? 'col-span-2' : ''}>
                <label className="text-sm font-medium capitalize">{f}</label>
                <input className="input-field mt-1" value={address[f]} onChange={(e) => setAddress({ ...address, [f]: e.target.value })} />
              </div>
            ))}
          </div>
        )}
      </div>

      <button onClick={handleCheckout} disabled={loading} className="btn-primary w-full py-3 text-lg">
        {loading ? 'Processing...' : `Pay ₹${total}`}
      </button>
    </div>
  );
}

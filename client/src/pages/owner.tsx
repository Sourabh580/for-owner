import { useEffect, useState, useRef } from "react";

interface Order {
id: string;
customer_name: string;
dish: string;
price: number;
time: string;
status: string;
}

export default function OwnerDashboard() {
const [orders, setOrders] = useState<Order[]>([]);
const previousOrdersRef = useRef<Order[]>([]);
const audioRef = useRef<HTMLAudioElement | null>(null);

// Load orders from localStorage
const loadOrders = () => {
const stored = localStorage.getItem("orders");
if (stored) {
try {
const parsed = JSON.parse(stored);
setOrders(parsed);
} catch {
setOrders([]);
}
} else {
setOrders([]);
}
};

// Play ding sound when new order arrives
const playDing = () => {
if (!audioRef.current) {
audioRef.current = new Audio(
"[https://actions.google.com/sounds/v1/alarms/beep_short.ogg](https://actions.google.com/sounds/v1/alarms/beep_short.ogg)"
);
}
audioRef.current.currentTime = 0;
audioRef.current.play();
};

// Detect new orders
useEffect(() => {
if (previousOrdersRef.current.length < orders.length) {
playDing();
}
previousOrdersRef.current = orders;
}, [orders]);

// Auto-refresh every 3 seconds
useEffect(() => {
loadOrders();
const interval = setInterval(loadOrders, 3000);
return () => clearInterval(interval);
}, []);

// Mark order completed
const completeOrder = (id: string) => {
const updated = orders.map((o) =>
o.id === id ? { ...o, status: "completed" } : o
);
setOrders(updated);
localStorage.setItem("orders", JSON.stringify(updated));
};

return ( <div className="p-6 min-h-screen bg-gray-50"> <h1 className="text-3xl font-bold mb-6">📋 Owner Dashboard</h1>
{orders.length === 0 ? ( <p className="text-gray-500">No pending orders</p>
) : ( <ul className="space-y-4">
{orders.map((order) => ( <li
           key={order.id}
           className="p-4 bg-white rounded shadow flex justify-between items-center"
         > <div> <p> <strong>Customer:</strong> {order.customer_name} </p> <p> <strong>Dish:</strong> {order.dish} </p> <p> <strong>Price:</strong> ₹{order.price} </p> <p> <strong>Time:</strong> {order.time} </p> <p> <strong>Status:</strong>{" "}
<span
className={
order.status === "completed"
? "text-green-600"
: "text-yellow-600"
}
>
{order.status} </span> </p> </div>
{order.status !== "completed" && (
<button
onClick={() => completeOrder(order.id)}
className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded"
>
✅ Complete </button>
)} </li>
))} </ul>
)} </div>
);
}

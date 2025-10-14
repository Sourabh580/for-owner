import React, { useState } from "react";

export default function OrderForm({ dish }) {
  const [name, setName] = useState("");
  const [table, setTable] = useState("");
  const [success, setSuccess] = useState(false);
  const backendUrl = "https://nevolt-backend.onrender.com";

  const placeOrder = async () => {
    const order = {
      customer: name,
      table: table,
      dish: dish.name,
      dishId: dish.id,
      price: dish.price,
    };
    const res = await fetch(`${backendUrl}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    if (res.ok) setSuccess(true);
  };

  return (
    <div style={{ margin: "24px 0" }}>
      <h3>Order This Dish</h3>
      <input placeholder="Your Name" value={name} onChange={e => setName(e.target.value)} />
      <input placeholder="Table No." value={table} onChange={e => setTable(e.target.value)} />
      <button onClick={placeOrder} disabled={!name || !table}>Place Order</button>
      {success && <div style={{ color: "green" }}>Order placed!</div>}
    </div>
  );
}

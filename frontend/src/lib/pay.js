import { api, forInvitation } from "@/lib/api";

const loadRazorpay = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = resolve;
  s.onerror = () => reject(new Error("We could not open the payment window. Check your connection and try again."));
  document.body.appendChild(s);
});

// Pay for one invitation's plan. Gives true once it is paid, or false if the window was closed.
export async function payFor(plan, invitation) {
  await loadRazorpay();
  const { data: order } = await api.post("/payments/create-order", { plan }, forInvitation(invitation));
  if (order.already_paid) return true; // an earlier payment went through
  return new Promise((resolve, reject) => {
    new window.Razorpay({
      key: order.key_id,
      amount: order.amount,
      currency: order.currency,
      name: "ForeverWed",
      description: `Invitation website: ${order.plan}`,
      order_id: order.order_id,
      prefill: { name: order.name, email: order.email },
      theme: { color: "#7D0C26" },
      handler: (r) => api.post("/payments/verify", {
        razorpay_order_id: r.razorpay_order_id,
        razorpay_payment_id: r.razorpay_payment_id,
        razorpay_signature: r.razorpay_signature,
      }).then(() => resolve(true), reject),
      modal: { ondismiss: () => resolve(false) },
    }).open();
  });
}

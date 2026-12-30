import React from 'react';
import { useNaari } from '../context/NaariContext';
import { ProductImage } from './ProductImage';
import { X, Trash2, Plus, Minus, ShoppingBag, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import confetti from 'canvas-confetti';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose }) => {
  const { cart, removeFromCart, updateCartQuantity, clearCart, addToast } = useNaari();

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 499 || subtotal === 0 ? 0 : 49;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    try {
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#EE4274', '#9466D5', '#F5D6CE'],
      });
    } catch (e) {}

    addToast(
      'success',
      'Sanctuary Order Placed!',
      `Order #NAARI-${Math.floor(100000 + Math.random() * 900000)} dispatched in 100% biodegradable, discreet packaging.`
    );
    clearCart();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md glass-card bg-white/95 border-l border-naari-blush-200 shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-naari-blush-100 flex items-center justify-between bg-gradient-to-r from-naari-blush-50 to-naari-lavender-50">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-naari-blush-500 text-white flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-naari-plum-900">
                  Your Sanctuary Cart
                </h3>
                <p className="text-xs text-slate-500">Curated organic & toxin-free care</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="w-16 h-16 rounded-3xl bg-naari-blush-50 text-naari-blush-400 flex items-center justify-center mx-auto mb-4">
                  <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
                </div>
                <h4 className="font-serif font-bold text-lg text-slate-700 mb-1">
                  Your cart is peacefully empty
                </h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mb-6">
                  Explore our certified organic pads, medical-grade silicone cups, herbal cramp elixirs, and hormone balance complexes.
                </p>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-naari-blush-500 to-naari-lavender-500 text-white text-xs font-semibold shadow-soft hover:shadow-soft-lg transition"
                >
                  Browse Essentials Marketplace
                </button>
              </div>
            ) : (
              cart.map(item => (
                <div
                  key={item.product.id}
                  className="p-3 rounded-2xl border border-naari-blush-100/80 bg-white shadow-soft-sm flex gap-3 items-center"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-slate-100">
                    <ProductImage
                      productId={item.product.id}
                      category={item.product.category}
                      name={item.product.name}
                      src={item.product.image}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] uppercase font-bold text-naari-blush-600 tracking-wider">
                      {item.product.brand}
                    </p>
                    <h5 className="text-xs font-semibold text-slate-800 line-clamp-1">
                      {item.product.name}
                    </h5>
                    <p className="text-xs font-bold text-naari-plum-900 mt-1">
                      ₹{item.product.price}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-slate-300 hover:text-rose-500 transition p-1"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, -1)}
                        className="p-1 hover:text-naari-blush-600 transition"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-semibold text-slate-700">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.product.id, 1)}
                        className="p-1 hover:text-naari-blush-600 transition"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-naari-blush-100 bg-white/80 space-y-3">
              <div className="p-2.5 rounded-xl bg-naari-blush-50/70 border border-naari-blush-200/50 flex items-center gap-2 text-xs text-naari-blush-700 font-medium">
                <Sparkles className="w-4 h-4 text-naari-blush-500 shrink-0" />
                <span>Complimentary organic bamboo panty-liner sample pack included!</span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-800">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Discreet Shipping</span>
                  <span className="font-semibold text-emerald-600">
                    {shipping === 0 ? 'FREE' : `₹${shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold text-naari-plum-900 pt-2 border-t border-slate-100">
                  <span>Total Due</span>
                  <span>₹{total}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-naari-blush-500 via-naari-lavender-500 to-naari-plum-800 text-white font-bold text-xs uppercase tracking-wider shadow-soft-lg hover:opacity-95 transition flex items-center justify-center gap-2 group"
              >
                <span>Proceed to Discreet Delivery</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Toxin-Free • Unbranded Outer Parcel • Carbon Neutral</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

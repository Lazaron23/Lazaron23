import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Minus, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { WatchModel } from '../data/watches';

export interface BagItem {
  key: string;
  watch: WatchModel;
  diameter: string;
  strap: string;
  quantity: number;
}

interface BagDrawerProps {
  isOpen: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onBrowseCollection?: () => void;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(price);

export const BagDrawer: React.FC<BagDrawerProps> = ({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onBrowseCollection,
}) => {
  const [checkoutStep, setCheckoutStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [formError, setFormError] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [orderTotal, setOrderTotal] = useState(0);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.watch.price * item.quantity, 0);

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!fullName.trim() || !phone.trim() || !address.trim() || !postalCode.trim()) {
      setFormError('Please complete all delivery verification fields.');
      return;
    }

    setOrderNumber(`VCL-${Math.floor(10000 + Math.random() * 90000)}`);
    setOrderTotal(subtotal);
    onClearBag();
    setCheckoutStep('confirmed');
  };

  const handleCloseDrawer = () => {
    if (checkoutStep === 'confirmed') {
      setCheckoutStep('bag');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        className="w-full max-w-md bg-[#F6F7FA] text-[#0F141D] h-full flex flex-col justify-between border-l border-slate-200 shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="px-6 py-5 bg-white border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              {checkoutStep === 'confirmed'
                ? 'Allocation Confirmed'
                : checkoutStep === 'checkout'
                  ? 'Courier Delivery Details'
                  : 'Acquisition Bag'}
            </h2>
            {checkoutStep === 'bag' && (
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {items.reduce((acc, i) => acc + i.quantity, 0)} timepiece(s) selected
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="p-2 rounded-md text-slate-500 hover:text-[#0F141D] hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {checkoutStep === 'confirmed' ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-[#0F141D]">
                <CheckCircle2 className="w-6 h-6 text-[#1D7A54] shrink-0" />
                <div>
                  <p className="text-sm font-semibold">Order #{orderNumber} Confirmed</p>
                  <p className="text-xs text-slate-500">Preparing Armoured Dispatch from Geneva</p>
                </div>
              </div>
              <dl className="pt-4 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Recipient</dt>
                  <dd className="font-medium">{fullName}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Destination</dt>
                  <dd className="font-medium text-right">
                    {address}, {postalCode}
                  </dd>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-100 text-sm">
                  <dt className="font-medium">Total Settled</dt>
                  <dd className="font-semibold font-mono-tabular">{formatPrice(orderTotal)}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full py-2.5 text-xs font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors cursor-pointer"
              >
                Return to Maison
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-display text-2xl text-[#0F141D]">Your bag is empty</p>
              <p className="mt-2 text-sm text-slate-500 max-w-xs">
                Explore the 2026 Manufacture Collection to configure and reserve a timepiece.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleCloseDrawer();
                  onBrowseCollection?.();
                }}
                className="mt-6 px-5 py-2.5 text-xs font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors cursor-pointer"
              >
                Browse Timepieces
              </button>
            </div>
          ) : checkoutStep === 'checkout' ? (
            <form id="checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              <div className="p-4 bg-white border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                <span className="text-slate-600">Insured Armoured Delivery</span>
                <span className="font-semibold text-[#174B87]">Complimentary</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Henri Delacroix"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#174B87]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Contact Telephone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+41 22 555 0194"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#174B87]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Delivery Street Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rue du Mont-Blanc 18, Genève"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#174B87]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="1201"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-md font-mono-tabular focus:outline-none focus:border-[#174B87]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {formError}
                </p>
              )}
            </form>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex gap-4 shadow-xs"
                >
                  <img
                    src={item.watch.image}
                    alt={item.watch.name}
                    className="w-20 h-20 rounded-lg object-cover bg-[#E8ECF2] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#0F141D] truncate">
                        {item.watch.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.watch.name}`}
                        className="text-slate-400 hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {item.diameter} · {item.strap}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-slate-200 rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono-tabular">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold font-mono-tabular">
                        {formatPrice(item.watch.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && checkoutStep !== 'confirmed' && (
          <div className="p-6 border-t border-slate-200 bg-white space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-500 text-xs">
                <span>Insured Courier Delivery</span>
                <span>Complimentary</span>
              </div>
              <div className="flex justify-between font-semibold text-base">
                <span>Subtotal</span>
                <span className="font-mono-tabular">{formatPrice(subtotal)}</span>
              </div>
            </div>

            {checkoutStep === 'bag' ? (
              <button
                type="button"
                onClick={() => setCheckoutStep('checkout')}
                className="w-full py-3 text-sm font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors cursor-pointer"
              >
                Proceed to Reservation
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setCheckoutStep('bag')}
                  className="px-4 py-3 text-xs font-medium border border-slate-200 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  className="flex-1 py-3 text-sm font-medium bg-[#174B87] text-white rounded-md hover:bg-[#113968] transition-colors cursor-pointer"
                >
                  Confirm Acquisition
                </button>
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-[#174B87]" />
              <span>Geneva Manufacture Certificate Included</span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};

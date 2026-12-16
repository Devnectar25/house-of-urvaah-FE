import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail,
  Phone,
  Clock,
  ArrowRight,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { apiClient } from '../lib/apiClient';

let cachedContactInfo = null;

export const ContactUs = () => {
  // Contact Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Order & Delivery Inquiry',
    message: '',
  });
  const [customSubject, setCustomSubject] = useState('');
  const [customSubjectError, setCustomSubjectError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isConsentChecked, setIsConsentChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const [contactInfo, setContactInfo] = useState(() => cachedContactInfo || {
    concierge: {
      section_badge: 'CLIENT SERVICES',
      section_title: 'CUSTOMER CARE',
      email: 'houseofurvaah@gmail.com',
      phone: '+91 98333 25657',
      hours: 'Monday – Saturday: 10:00 AM – 7:00 PM IST'
    },
    boutiques: {
      section_badge: 'FLAGSHIP BOUTIQUES',
      section_title: 'STORE LOCATIONS',
      locations: [
        {
          id: 1,
          name: 'House of Urvaah',
          address: 'Mumbai, Maharashtra, India 400070',
          phone: '+91 98333 25657',
          is_active: true
        },
        {
          id: 2,
          name: 'NEW DELHI CUSTOMER CARE & SHOWROOM',
          address: 'Mehrauli Heritage District,\nStyle Mile, New Delhi 110030',
          phone: '+91 98333 25657',
          is_active: true
        }
      ]
    }
  });

  const fetchContactInfo = async () => {
    try {
      const res = await apiClient('/api/ui/contact-info');
      if (res && res.success && res.data) {
        cachedContactInfo = res.data;
        setContactInfo(res.data);
      }
    } catch (err) {
      console.warn('Could not fetch dynamic contact details:', err.message);
    }
  };

  useEffect(() => {
    fetchContactInfo();
  }, []);

  const validateIndianMobile = (value) => {
    const clean = (value || '').replace(/\D/g, '');
    let digits = clean;
    if (clean.length === 12 && clean.startsWith('91')) digits = clean.slice(2);
    if (clean.length === 11 && clean.startsWith('0')) digits = clean.slice(1);

    if (!digits) {
      return { isValid: false, error: 'Mobile number is required.' };
    }
    if (!/^[6-9]/.test(digits)) {
      return { isValid: false, error: 'Mobile number must start with 6, 7, 8, or 9.' };
    }
    if (digits.length < 10) {
      return { isValid: false, error: `Please enter a complete 10-digit mobile number (${digits.length}/10 digits).` };
    }
    if (digits.length > 10) {
      return { isValid: false, error: 'Mobile number cannot exceed 10 digits.' };
    }
    if (/^(\d)\1{9}$/.test(digits)) {
      return { isValid: false, error: 'Please enter a valid, non-repetitive mobile number.' };
    }
    return { isValid: true, error: '', clean: digits };
  };

  const handlePhoneChange = (e) => {
    let raw = e.target.value.replace(/\D/g, '');
    if (raw.length === 12 && raw.startsWith('91')) raw = raw.slice(2);
    if (raw.length === 11 && raw.startsWith('0')) raw = raw.slice(1);
    raw = raw.slice(0, 10);

    setFormData((prev) => ({ ...prev, phone: raw }));

    if (phoneTouched || raw.length > 0) {
      const res = validateIndianMobile(raw);
      setPhoneError(res.isValid ? '' : res.error);
    } else {
      setPhoneError('');
    }
  };

  const handlePhoneBlur = () => {
    setPhoneTouched(true);
    const res = validateIndianMobile(formData.phone);
    setPhoneError(res.isValid ? '' : res.error);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'subject' && value !== 'Other') {
      setCustomSubjectError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPhoneTouched(true);

    const phoneValidation = validateIndianMobile(formData.phone);
    if (!phoneValidation.isValid) {
      setPhoneError(phoneValidation.error);
      const phoneInputEl = document.getElementById('contact-phone-input');
      phoneInputEl?.focus();
      return;
    }

    if (formData.subject === 'Other' && !customSubject.trim()) {
      setCustomSubjectError('Please enter your enquiry subject');
      const customSubjectEl = document.getElementById('contact-custom-subject-input');
      customSubjectEl?.focus();
      return;
    }

    if (!formData.name || !formData.email || !formData.message) return;

    if (!isConsentChecked) {
      setSubmitError('Please agree to the Terms & Conditions, Privacy Policy and Cookie Policy.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    const finalSubject = formData.subject === 'Other'
      ? customSubject.trim()
      : formData.subject;

    try {
      await apiClient('/api/contact/submit', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: finalSubject,
          message: formData.message,
        }),
      });

      setIsSubmitted(true);
      setPhoneError('');
      setPhoneTouched(false);
      setCustomSubject('');
      setCustomSubjectError('');
      setIsConsentChecked(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'Order Inquiry',
        message: '',
      });
      setTimeout(() => {
        setIsSubmitted(false);
      }, 5000);
    } catch (err) {
      console.error('Contact submission error:', err);
      setSubmitError(err.message || 'Failed to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-full min-h-screen bg-white text-brand-dark font-serif pt-24 pb-8 md:pt-32 md:pb-10 overflow-x-hidden select-none">
      <SEOHead
        title="Contact Us | House of Urvaah — Customer Care & Client Support"
        description="Connect with House of Urvaah customer care for styling advice, order inquiries, returns, and sizing consultations."
        keywords="House of Urvaah contact, customer care, order inquiries, bespoke sizing"
      />

      {/* 1. HERO HEADER SECTION */}
      <section className="w-full max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 mb-10 md:mb-14">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center flex flex-col items-center"
        >
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-normal tracking-wider uppercase text-brand-dark">
            CONTACT US
          </h1>
        </motion.div>
      </section>

      {/* 2. TWO-COLUMN CONTACT SECTION */}
      <section id="direct-enquiry" className="w-full max-w-[1600px] mx-auto px-6 sm:px-10 lg:px-16 mb-[70px] md:mb-[102px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Minimalist Luxury Form */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 bg-brand-powder-blue-soft p-8 sm:p-10 md:p-12 border border-neutral-200/80 rounded-xs shadow-sm"
          >
            <span className="text-[10px] sm:text-xs font-serif tracking-[0.3em] uppercase text-neutral-800 font-semibold mb-2 block">
              DIRECT ENQUIRY
            </span>
            <h2 className="section-heading font-serif tracking-[0.1em] text-brand-dark mb-8">
              SEND A MESSAGE
            </h2>

            {isSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 flex flex-col items-center text-center space-y-4"
              >
                <CheckCircle2 className="w-12 h-12 text-emerald-800 stroke-[1.5]" />
                <h3 className="text-xl font-serif tracking-widest uppercase text-neutral-900 font-semibold">
                  ENQUIRY RECEIVED
                </h3>
                <p className="text-xs sm:text-sm font-serif text-neutral-800 max-w-md font-normal">
                  Thank you for reaching out to House of Urvaah.
                  Our Customer Care will respond to your enquiry within 24 hours.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6 font-serif">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Full Name */}
                  <div className="flex flex-col space-y-2">
                    <label className="text-xs tracking-[0.2em] uppercase text-neutral-900 font-semibold block">
                      FULL NAME *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Eleanor Vance"
                      className="w-full bg-white border border-neutral-300 px-4 py-3 text-xs text-neutral-900 placeholder:text-neutral-400 font-medium focus:outline-none focus:border-ui-focus transition-colors"
                    />
                  </div>

                  {/* Email Address */}
                  <div className="flex flex-col space-y-2">
                    <label className="text-xs tracking-[0.2em] uppercase text-neutral-900 font-semibold block">
                      EMAIL ADDRESS *
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="eleanor@example.com"
                      className="w-full bg-white border border-neutral-300 px-4 py-3 text-xs text-neutral-900 placeholder:text-neutral-400 font-medium focus:outline-none focus:border-ui-focus transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Phone Number with Full Validations */}
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs tracking-[0.2em] uppercase text-neutral-900 font-semibold block">
                        PHONE NUMBER *
                      </label>
                      {formData.phone && (
                        <span className={`text-[10px] font-sans font-medium ${
                          formData.phone.length === 10 && !phoneError ? 'text-emerald-700' : 'text-neutral-600'
                        }`}>
                          {formData.phone.length}/10 digits
                        </span>
                      )}
                    </div>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-xs font-semibold text-neutral-600 select-none pointer-events-none">
                        +91
                      </span>
                      <input
                        id="contact-phone-input"
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone.length > 5 ? `${formData.phone.slice(0, 5)} ${formData.phone.slice(5, 10)}` : formData.phone}
                        onChange={handlePhoneChange}
                        onBlur={handlePhoneBlur}
                        maxLength={11}
                        className={`w-full bg-white border ${
                          phoneError
                            ? 'border-rose-500 focus:border-rose-600'
                            : formData.phone.length === 10 && !phoneError
                            ? 'border-emerald-600 focus:border-emerald-600'
                            : 'border-neutral-300 focus:border-ui-focus'
                        } pl-11 pr-9 py-3 text-xs text-neutral-900 placeholder:text-neutral-400 font-medium focus:outline-none transition-colors tabular-nums`}
                      />
                      {formData.phone.length === 10 && !phoneError && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 absolute right-3 pointer-events-none" />
                      )}
                      {phoneError && (
                        <AlertCircle className="w-4 h-4 text-rose-500 absolute right-3 pointer-events-none" />
                      )}
                    </div>
                    {phoneError && (
                      <p className="text-[11px] text-rose-600 font-sans tracking-wide mt-1 flex items-center gap-1 font-medium">
                        {phoneError}
                      </p>
                    )}
                  </div>

                  {/* Topic / Subject */}
                  <div className="flex flex-col space-y-2">
                    <label className="text-xs tracking-[0.2em] uppercase text-neutral-900 font-semibold block">
                      ENQUIRY SUBJECT
                    </label>
                    <select
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className="w-full bg-white border border-neutral-300 px-4 py-3 text-xs text-neutral-900 font-medium focus:outline-none focus:border-ui-focus transition-colors"
                    >
                      <option value="Order & Delivery Inquiry">Order & Delivery Inquiry</option>
                      <option value="Returns, Exchanges & Refunds">Returns, Exchanges & Refunds</option>
                      <option value="Size, Fit & Styling Advice">Size, Fit & Styling Advice</option>
                      <option value="Payment, Invoice & Billing">Payment, Invoice & Billing</option>
                      <option value="Private Customer Care">Private Customer Care & Bespoke Orders</option>
                      <option value="Press, PR & Wholesale">Press, PR & Wholesale</option>
                      <option value="Other">Other (Write Custom Subject)</option>
                    </select>

                    {formData.subject === 'Other' && (
                      <div className="pt-1">
                        <input
                          id="contact-custom-subject-input"
                          type="text"
                          name="customSubject"
                          required
                          value={customSubject}
                          onChange={(e) => {
                            setCustomSubject(e.target.value);
                            if (customSubjectError) setCustomSubjectError('');
                          }}
                          placeholder="Enter your custom subject *"
                          className={`w-full bg-white border ${
                            customSubjectError
                              ? 'border-rose-500 focus:border-rose-600'
                              : 'border-neutral-300 focus:border-ui-focus'
                          } px-4 py-3 text-xs text-neutral-900 placeholder:text-neutral-400 font-medium focus:outline-none transition-colors`}
                        />
                        {customSubjectError && (
                          <p className="text-[11px] text-rose-600 font-sans tracking-wide mt-1 flex items-center gap-1 font-medium">
                            {customSubjectError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col space-y-2">
                  <label className="text-xs tracking-[0.2em] uppercase text-neutral-900 font-semibold block">
                    YOUR MESSAGE *
                  </label>
                  <textarea
                    name="message"
                    required
                    rows="5"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="How may our Customer Care assist you?"
                    className="w-full bg-white border border-neutral-300 px-4 py-3 text-xs text-neutral-900 placeholder:text-neutral-400 font-medium focus:outline-none focus:border-ui-focus transition-colors resize-none"
                  />
                </div>

                {/* Policy Consent Checkbox */}
                <div className="pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isConsentChecked}
                      onChange={(e) => {
                        setIsConsentChecked(e.target.checked);
                        if (submitError) setSubmitError(null);
                      }}
                      className="mt-0.5 w-4 h-4 accent-ui-selected-control border-neutral-300 rounded-none cursor-pointer shrink-0"
                      required
                    />
                    <span className="text-[11px] sm:text-xs font-sans text-neutral-700 leading-relaxed">
                      I agree to the{' '}
                      <Link
                        to="/terms-and-conditions"
                        className="underline text-neutral-900 hover:text-black font-medium"
                      >
                        Terms &amp; Conditions
                      </Link>
                      ,{' '}
                      <Link
                        to="/privacy-policy"
                        className="underline text-neutral-900 hover:text-black font-medium"
                      >
                        Privacy Policy
                      </Link>{' '}
                      and{' '}
                      <Link
                        to="/cookie-policy"
                        className="underline text-neutral-900 hover:text-black font-medium"
                      >
                        Cookie Policy
                      </Link>
                    </span>
                  </label>
                </div>

                {/* Error Banner */}
                {submitError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded flex items-center gap-2.5 font-sans">
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting || !isConsentChecked}
                  className="w-full sm:w-auto bg-ui-cta text-ui-cta-text text-xs font-semibold tracking-[0.25em] uppercase px-8 py-4 hover:bg-ui-cta-hover hover:text-ui-cta-hover-text disabled:bg-brand-dark disabled:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-3 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>SENDING...</span>
                    </>
                  ) : (
                    <>
                      <span>SEND ENQUIRY</span>
                      <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>

          {/* Right Column: Store Flagships & Contacts */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col space-y-10"
          >
            {/* Customer Care Channels */}
            <div className="space-y-6">
              <h3 className="text-xl font-serif tracking-[0.15em] uppercase text-brand-dark">
                {contactInfo.concierge?.section_title || 'CUSTOMER CARE'}
              </h3>

              <div className="space-y-4 text-xs font-serif text-neutral-800 font-normal">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-neutral-800 mt-0.5 shrink-0 stroke-[1.75]" />
                  <div>
                    <span className="block font-semibold uppercase text-neutral-900 tracking-wider">EMAIL CUSTOMER CARE</span>
                    <a href={`mailto:${contactInfo.concierge?.email || 'houseofurvaah@gmail.com'}`} className="hover:underline hover:text-ui-link-hover text-neutral-800 font-medium block mt-0.5">
                      {contactInfo.concierge?.email || 'houseofurvaah@gmail.com'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-neutral-800 mt-0.5 shrink-0 stroke-[1.75]" />
                  <div>
                    <span className="block font-semibold uppercase text-neutral-900 tracking-wider">DIRECT HOTLINE</span>
                    <a href={`tel:${(contactInfo.concierge?.phone || '+91 98333 25657').replace(/\s+/g, '')}`} className="hover:underline hover:text-ui-link-hover text-neutral-800 font-medium block mt-0.5">
                      {contactInfo.concierge?.phone || '+91 98333 25657'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-neutral-800 mt-0.5 shrink-0 stroke-[1.75]" />
                  <div>
                    <span className="block font-semibold uppercase text-neutral-900 tracking-wider">CUSTOMER CARE HOURS</span>
                    <span className="block text-neutral-800 font-medium mt-0.5">
                      {contactInfo.concierge?.hours || 'Monday – Saturday: 10:00 AM – 7:00 PM IST'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Store Address */}
            <div className="space-y-6">
              <h3 className="text-xl font-serif tracking-[0.15em] uppercase text-brand-dark">
                ADDRESS
              </h3>

              <div className="space-y-6 text-xs font-serif font-normal text-neutral-800 border-l-2 border-neutral-400 pl-4">
                {(contactInfo.boutiques?.locations || [])
                  .filter((loc) => loc.is_active !== false)
                  .map((loc) => (
                    <div key={loc.id || loc.name}>
                      <h4 className="font-semibold uppercase text-neutral-900 tracking-wider text-sm mb-1">
                        {loc.name}
                      </h4>
                      <p className="leading-relaxed text-neutral-800 whitespace-pre-line">
                        {loc.address ? loc.address
                          .replace(/Eastern winds[\s\S]*?(Mumbai\s*400070|Mumbai\s*-\s*400070)/i, 'Mumbai, Maharashtra, India 400070')
                          .replace('Mumbai - 400070', 'Mumbai, Maharashtra, India 400070')
                          .replace(/Maharashtra\s*,?\s*400070/i, 'Maharashtra, India 400070')
                          .replace('Eastern winds, 1402, E wing, Kurla East', 'Eastern winds, 1402, E wing,\nKurla East')
                          .replace('Kala Ghoda Arts District, Colaba Causeway', 'Kala Ghoda Arts District,\nColaba Causeway') : ''}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
};

export default ContactUs;

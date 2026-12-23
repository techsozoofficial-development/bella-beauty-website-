import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroSparkles, HeroWave } from '../components/Icons';
import { Ornament } from '../components/Ornament';
import { MEMBERSHIP_PLANS } from '../config/membership';
import { useSalon } from '../context/SalonContext';
import { useReveal } from '../hooks/useReveal';
import { formatCurrency } from '../utils/format';

interface DetailedPlan {
  name: 'Silver' | 'Gold' | 'Platinum';
  percent: number;
  fee: number;
  badgeClass: string;
  enquiryName: string;
  tagline: string;
  highlight?: boolean;
  perks: string[];
}

const DETAILED_PLANS: readonly DetailedPlan[] = [
  {
    name: MEMBERSHIP_PLANS.Silver.id,
    percent: MEMBERSHIP_PLANS.Silver.discountPercent,
    fee: MEMBERSHIP_PLANS.Silver.price,
    badgeClass: MEMBERSHIP_PLANS.Silver.badgeClass,
    enquiryName: MEMBERSHIP_PLANS.Silver.enquiryName,
    tagline: 'Ideal for monthly grooming, threading, facials and nail care.',
    perks: [
      `${MEMBERSHIP_PLANS.Silver.discountPercent}% off eligible salon services`,
      'Valid for a full 12 months from activation',
      'Includes hair, facials, waxing, nails & saree draping',
      'Excludes makeup services & makeup offers',
    ],
  },
  {
    name: MEMBERSHIP_PLANS.Gold.id,
    percent: MEMBERSHIP_PLANS.Gold.discountPercent,
    fee: MEMBERSHIP_PLANS.Gold.price,
    badgeClass: MEMBERSHIP_PLANS.Gold.badgeClass,
    enquiryName: MEMBERSHIP_PLANS.Gold.enquiryName,
    tagline: 'Balanced year-round savings for regular visits and celebrations.',
    highlight: true,
    perks: [
      `${MEMBERSHIP_PLANS.Gold.discountPercent}% off eligible salon services`,
      'Valid for a full 12 months from activation',
      'Covers hair, facials, waxing, nails & saree draping',
      'Excludes makeup services & makeup offers',
    ],
  },
  {
    name: MEMBERSHIP_PLANS.Platinum.id,
    percent: MEMBERSHIP_PLANS.Platinum.discountPercent,
    fee: MEMBERSHIP_PLANS.Platinum.price,
    badgeClass: MEMBERSHIP_PLANS.Platinum.badgeClass,
    enquiryName: MEMBERSHIP_PLANS.Platinum.enquiryName,
    tagline: 'Maximum savings for bridal prep, festive seasons and families.',
    perks: [
      `${MEMBERSHIP_PLANS.Platinum.discountPercent}% off eligible salon services`,
      'Valid for a full 12 months from activation',
      'Highest discount on hair, spa facials & grooming',
      'Excludes makeup services & makeup offers',
    ],
  },
];

const SPEND_PRESETS: ReadonlyArray<{ label: string; amount: number }> = [
  { label: 'Regular care', amount: 22000 },
  { label: 'Bridal prep & glow', amount: 38000 },
  { label: 'Full year care', amount: 55000 },
];

const COMPARISON_ROWS: ReadonlyArray<{
  feature: string;
  silver: string;
  gold: string;
  platinum: string;
}> = [
  {
    feature: 'Annual membership fee',
    silver: '₹1,999',
    gold: '₹3,999',
    platinum: '₹5,999',
  },
  {
    feature: 'Flat discount on services',
    silver: '10% off',
    gold: '15% off',
    platinum: '20% off',
  },
  {
    feature: 'Validity period',
    silver: '12 months',
    gold: '12 months',
    platinum: '12 months',
  },
  {
    feature: 'Makeup services',
    silver: 'Not included',
    gold: 'Not included',
    platinum: 'Not included',
  },
  {
    feature: 'Hair, facials, nails & saree',
    silver: 'Included',
    gold: 'Included',
    platinum: 'Included',
  },
  {
    feature: 'Combine with special offers',
    silver: 'Yes',
    gold: 'Yes',
    platinum: 'Yes',
  },
  {
    feature: 'Break-even yearly spend',
    silver: '₹19,990',
    gold: '₹26,660',
    platinum: '₹29,995',
  },
];

const MEMBERSHIP_FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: 'Do memberships or offers include makeup services?',
    answer:
      'No. Silver, Gold and Platinum memberships and special offers apply to hair, facials, threading, waxing, bleach, manicure, pedicure, nail art, mehendi and saree draping. Makeup services are excluded.',
  },
  {
    question: 'Can I combine my membership discount with special offers?',
    answer:
      'Yes, on all eligible non-makeup services. Ask the salon team about current offers when confirming your booking on WhatsApp.',
  },
  {
    question: 'How do I activate a membership plan?',
    answer:
      'Choose your preferred tier and send an enquiry through WhatsApp. The salon team will confirm the details and activate your 12-month plan during your visit.',
  },
  {
    question: 'How long is a membership valid?',
    answer:
      'Every plan is valid for 12 months from the date of activation, so you can enjoy year-round savings across everyday care and special occasions.',
  },
];

function CheckIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4.5 10.5 8 14l7.5-8" />
    </svg>
  );
}

export function MembershipsPage() {
  const { openBooking } = useSalon();
  const [annualSpend, setAnnualSpend] = useState(38000);

  useReveal([]);

  const calculations = useMemo(() => {
    const list = DETAILED_PLANS.map((plan) => {
      const grossSavings = Math.round((annualSpend * plan.percent) / 100);
      const netSavings = grossSavings - plan.fee;
      return { ...plan, grossSavings, netSavings };
    });
    const best = list.reduce((top, cur) => (cur.netSavings > top.netSavings ? cur : top), list[0]);
    return { list, bestName: best.netSavings > 0 ? best.name : null };
  }, [annualSpend]);

  return (
    <>
      {/* Animated Memberships Hero */}
      <section className="intro-bg relative isolate overflow-hidden text-center -mt-[80px] min-[761px]:-mt-[96px] pt-[104px] min-[761px]:pt-[134px] pb-[68px] min-[761px]:pb-[96px]">
        <div
          aria-hidden="true"
          className="anim-hero-orb-a pointer-events-none absolute -left-20 top-[14%] w-[260px] h-[260px] min-[761px]:w-[380px] min-[761px]:h-[380px] rounded-full bg-[#e9c8f4]/40 blur-3xl z-[-1]"
        />
        <div
          aria-hidden="true"
          className="anim-hero-orb-b pointer-events-none absolute -right-16 top-[20%] w-[240px] h-[240px] min-[761px]:w-[340px] min-[761px]:h-[340px] rounded-full bg-[#efd6a8]/38 blur-3xl z-[-1]"
        />

        <div className="salon-wrap max-w-[780px] relative flex flex-col items-center">
          <Ornament />

          <div
            style={{ animationDelay: '0.08s' }}
            className="anim-rise mt-3.5 inline-flex items-center gap-2.5 text-[0.73rem] min-[761px]:text-[0.8rem] uppercase tracking-[0.2em] text-purple-kicker font-bold leading-none"
          >
            <span>Bella Beauty</span>
            <span aria-hidden="true" className="w-1 h-1 rounded-full bg-gold" />
            <span>12-Month Plans</span>
          </div>

          <h1 className="relative inline-block mt-4 mb-5 text-[clamp(2.9rem,10.2vw,5.2rem)] leading-[0.96] tracking-[-0.04em] text-heading">
            <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <span style={{ animationDelay: '0.14s' }} className="anim-hero-line block">
                Salon memberships,
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-[0.08em]">
              <em
                style={{ animationDelay: '0.28s' }}
                className="anim-hero-line anim-hero-shimmer inline-block text-purple-em italic pr-[0.04em]"
              >
                made to reward you.
              </em>
            </span>
            <HeroSparkles className="anim-twinkle absolute w-[0.38em] -right-[0.3em] top-[0.9em] text-gold pointer-events-none" />
          </h1>

          <p
            style={{ animationDelay: '0.4s' }}
            className="anim-rise max-w-[54ch] text-[0.98rem] min-[761px]:text-[1.08rem] text-purple-muted leading-[1.68] text-balance"
          >
            Save 10% to 20% on salon services for an entire year—from everyday threading and facials to hair styling, nail care, mehendi and saree draping. Excludes makeup services.
          </p>

          <div
            style={{ animationDelay: '0.52s' }}
            className="anim-rise mt-7 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl min-[640px]:rounded-full bg-paper/80 backdrop-blur-md border border-[#e7d8ee] px-4 py-2.5 min-[640px]:px-6 text-[0.82rem] min-[761px]:text-[0.88rem] text-[#49324e] shadow-[0_8px_24px_-14px_rgba(54,24,63,0.16)]"
          >
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CheckIcon className="w-4 h-4 text-gold-dark" />
              Valid 12 months
            </span>
            <span aria-hidden="true" className="hidden min-[640px]:inline text-gold">
              •
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Excludes makeup
            </span>
            <span aria-hidden="true" className="hidden min-[640px]:inline text-gold">
              •
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <CheckIcon className="w-4 h-4 text-gold-dark" />
              Stackable with offers
            </span>
          </div>
        </div>

        <HeroWave className="absolute right-0 -bottom-px w-full h-[38px] min-[761px]:h-[clamp(46px,4.5vw,72px)] pointer-events-none" />
      </section>

      {/* Tier Cards */}
      <section className="salon-wrap max-w-[1160px] pt-10 min-[761px]:pt-14 pb-12 min-[761px]:pb-20">
        <div className="grid grid-cols-1 min-[901px]:grid-cols-3 gap-5 min-[901px]:gap-7 items-stretch">
          {DETAILED_PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`reveal relative flex flex-col rounded-[26px] p-7 min-[761px]:p-8 transition-all duration-300 hover:-translate-y-1 ${
                plan.highlight
                  ? 'bg-gradient-to-b from-[#400956] via-[#530d6c] to-[#340645] text-white shadow-[0_24px_54px_-16px_rgba(64,9,86,0.48)] border border-gold/40 min-[901px]:scale-[1.03]'
                  : 'bg-white text-ink border border-[#eadced] shadow-[0_14px_34px_-18px_rgba(54,24,63,0.16)] hover:shadow-[0_18px_40px_-16px_rgba(54,24,63,0.22)]'
              }`}
            >
              {plan.highlight && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d6aa63] to-[#f1d18f] px-4 py-1 text-[0.72rem] uppercase tracking-[0.16em] font-bold text-[#351142] shadow-md whitespace-nowrap">
                  Most popular
                </span>
              )}

              <div className="flex items-center gap-3.5">
                <i
                  aria-hidden="true"
                  className={`block w-10 h-10 rounded-full shrink-0 ${plan.badgeClass}`}
                />
                <div>
                  <h2 className="text-[2.2rem] leading-none m-0">{plan.name}</h2>
                  <p
                    className={`text-[0.82rem] uppercase tracking-[0.14em] mt-1 ${
                      plan.highlight ? 'text-[#f0d59f]' : 'text-purple-kicker'
                    }`}
                  >
                    12-Month Plan
                  </p>
                </div>
              </div>

              <div
                className={`mt-6 pb-5 border-b ${
                  plan.highlight ? 'border-white/15' : 'border-[#efe4f1]'
                }`}
              >
                <div className="flex items-baseline gap-2.5">
                  <span
                    className={`font-display text-[3.1rem] leading-none tracking-[-0.04em] ${
                      plan.highlight ? 'text-[#f6dfa8]' : 'text-purple'
                    }`}
                  >
                    {plan.percent}% off
                  </span>
                  <span className={plan.highlight ? 'text-white/75 text-sm' : 'text-purple-soft text-sm'}>
                    eligible services
                  </span>
                </div>
                <p className={`mt-2 text-[1.05rem] ${plan.highlight ? 'text-white/90' : 'text-ink'}`}>
                  <strong>{formatCurrency(plan.fee)}</strong>{' '}
                  <span className={plan.highlight ? 'text-white/70 text-sm' : 'text-purple-soft text-sm'}>
                    per year
                  </span>
                </p>
              </div>

              <p
                className={`mt-5 text-[0.95rem] leading-[1.6] ${
                  plan.highlight ? 'text-white/80' : 'text-purple-muted'
                }`}
              >
                {plan.tagline}
              </p>

              <ul className="mt-5 mb-7 space-y-3 flex-1">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2.5 text-[0.93rem] leading-[1.45]">
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full grid place-items-center shrink-0 ${
                        plan.highlight
                          ? 'bg-gold/25 text-[#f6dfa8]'
                          : 'bg-[#f4e6f8] text-purple'
                      }`}
                    >
                      <CheckIcon className="w-3.5 h-3.5" />
                    </span>
                    <span className={plan.highlight ? 'text-white/90' : 'text-[#432c48]'}>
                      {perk}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => openBooking(plan.enquiryName)}
                className={
                  plan.highlight
                    ? 'btn-primary hero-cta-sheen !bg-none !bg-paper !text-purple-deep hover:!bg-white w-full min-h-[50px] font-medium'
                    : 'btn-primary hero-cta-sheen w-full min-h-[50px]'
                }
              >
                Enquire about {plan.name}
              </button>
            </article>
          ))}
        </div>

        <p className="text-center text-[0.95rem] text-purple-muted mt-8 max-w-[640px] mx-auto">
          Membership discounts and special offers apply to eligible salon services (hair, facials, waxing, threading, bleach, nails, mehendi &amp; saree draping). Makeup services are excluded.
        </p>
      </section>

      {/* Interactive Savings Calculator */}
      <section className="memberships-bg py-14 min-[761px]:py-20">
        <div className="salon-wrap max-w-[1040px]">
          <div className="text-center">
            <Ornament />
            <h2 className="reveal text-[2.6rem] min-[761px]:text-[clamp(2.9rem,4.4vw,4.4rem)] mt-2 mb-3">
              Estimate your <em className="text-purple-em italic">yearly savings</em>
            </h2>
            <p className="reveal text-purple-muted max-w-[54ch] mx-auto text-[0.98rem] min-[761px]:text-[1.05rem]">
              Slide your expected annual salon spend to see how much each plan saves you after the membership fee.
            </p>
          </div>

          <div className="reveal mt-9 rounded-[26px] bg-paper/90 border border-[#e7d8ee] p-6 min-[761px]:p-9 shadow-[0_18px_46px_-22px_rgba(54,24,63,0.18)]">
            <div className="flex flex-col min-[761px]:flex-row min-[761px]:items-center justify-between gap-4">
              <div>
                <p className="text-[0.78rem] uppercase tracking-[0.16em] text-purple-kicker font-bold">
                  Estimated yearly salon spend
                </p>
                <p className="font-display text-[2.6rem] min-[761px]:text-[3.2rem] leading-none text-heading mt-1 tabular-nums">
                  {formatCurrency(annualSpend)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {SPEND_PRESETS.map((preset) => {
                  const active = annualSpend === preset.amount;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setAnnualSpend(preset.amount)}
                      className={`rounded-full px-3.5 py-1.5 text-[0.84rem] border transition-colors ${
                        active
                          ? 'bg-purple text-white border-purple'
                          : 'bg-white border-[#dfcde4] text-[#49324e] hover:border-purple/50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6">
              <input
                type="range"
                aria-label="Estimated yearly salon spend"
                min={5000}
                max={80000}
                step={1000}
                value={annualSpend}
                onChange={(e) => setAnnualSpend(Number(e.target.value))}
                className="w-full accent-purple cursor-pointer"
              />
              <div className="flex justify-between text-[0.8rem] text-purple-soft mt-1.5 tabular-nums">
                <span>₹5,000</span>
                <span>₹40,000</span>
                <span>₹80,000</span>
              </div>
            </div>

            <div className="grid grid-cols-1 min-[700px]:grid-cols-3 gap-4 mt-7">
              {calculations.list.map((item) => {
                const isBest = calculations.bestName === item.name;
                const saves = item.netSavings > 0;
                return (
                  <div
                    key={item.name}
                    className={`rounded-2xl p-5 border transition-colors ${
                      isBest
                        ? 'bg-[#f6eafa] border-purple/50'
                        : 'bg-white border-[#ede2f0]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[1.65rem] leading-none text-heading">
                        {item.name}
                      </span>
                      {isBest && (
                        <span className="rounded-full bg-purple text-white text-[0.7rem] uppercase tracking-[0.12em] px-2.5 py-0.5 font-semibold">
                          Best value
                        </span>
                      )}
                    </div>
                    <p className="text-[0.86rem] text-purple-soft mt-2 tabular-nums">
                      Discount: {formatCurrency(item.grossSavings)} − Fee: {formatCurrency(item.fee)}
                    </p>
                    <p
                      className={`mt-2 text-[1.35rem] font-semibold tabular-nums ${
                        saves ? 'text-purple' : 'text-[#7b6782]'
                      }`}
                    >
                      {saves
                        ? `Save ${formatCurrency(item.netSavings)} net`
                        : `${formatCurrency(Math.abs(item.netSavings))} to break even`}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Plan Comparison Table */}
      <section className="salon-wrap max-w-[1040px] py-14 min-[761px]:py-20">
        <div className="text-center">
          <Ornament />
          <h2 className="reveal text-[2.6rem] min-[761px]:text-[clamp(2.9rem,4.4vw,4.4rem)] mt-2 mb-8">
            Compare <em className="text-purple-em italic">plans</em>
          </h2>
        </div>

        <div className="reveal overflow-x-auto rounded-[22px] border border-[#e9dceb] bg-white shadow-[0_14px_34px_-20px_rgba(54,24,63,0.16)]">
          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead>
              <tr className="bg-[#faf4fc] border-b border-[#e9dceb]">
                <th className="py-4 px-5 text-[0.82rem] uppercase tracking-[0.14em] text-purple-kicker font-bold">
                  Benefit
                </th>
                <th className="py-4 px-5 font-display text-[1.6rem] font-normal text-heading text-center">
                  Silver
                </th>
                <th className="py-4 px-5 font-display text-[1.6rem] font-normal text-purple text-center bg-[#f4e6f8]/60">
                  Gold
                </th>
                <th className="py-4 px-5 font-display text-[1.6rem] font-normal text-heading text-center">
                  Platinum
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="border-b border-[#f0e7f3] last:border-b-0">
                  <td className="py-3.5 px-5 text-[0.95rem] text-[#432c48]">{row.feature}</td>
                  <td className="py-3.5 px-5 text-[0.95rem] text-center tabular-nums">
                    {row.silver}
                  </td>
                  <td className="py-3.5 px-5 text-[0.95rem] text-center font-medium text-purple bg-[#f4e6f8]/40 tabular-nums">
                    {row.gold}
                  </td>
                  <td className="py-3.5 px-5 text-[0.95rem] text-center tabular-nums">
                    {row.platinum}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-lavender-bg text-center py-14 min-[761px]:py-[78px]">
        <Ornament />
        <h2 className="reveal text-[2.6rem] min-[761px]:text-[clamp(2.9rem,4.4vw,4.4rem)] mt-2 mb-8">
          Membership <em className="text-purple-em italic">questions</em>
        </h2>

        <div className="max-w-[740px] w-[90%] mx-auto text-left">
          {MEMBERSHIP_FAQS.map((faq) => (
            <details key={faq.question} className="reveal faq-item border-b border-[#dccbe0]">
              <summary className="cursor-pointer flex justify-between items-center gap-3.5 list-none py-[18px] text-[1.08rem]">
                {faq.question}
              </summary>
              <p className="accordion-body text-[0.98rem] min-[761px]:text-[1.04rem] text-purple-muted leading-[1.65] pr-5 pb-[22px]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="salon-wrap max-w-[1040px] py-14 min-[761px]:py-20">
        <div className="reveal relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#3c0750] via-[#5d0f77] to-[#340645] text-white px-6 py-12 min-[761px]:px-14 min-[761px]:py-14 text-center shadow-[0_24px_56px_-18px_rgba(54,24,63,0.45)]">
          <h2 className="text-[2.4rem] min-[761px]:text-[clamp(2.8rem,4.2vw,4rem)] leading-[1.02]">
            Ready to start <em className="text-[#f5dfa9] italic">saving?</em>
          </h2>
          <p className="mt-4 max-w-[48ch] mx-auto text-white/85 text-[0.98rem] min-[761px]:text-[1.06rem] leading-[1.65]">
            Send a quick WhatsApp enquiry to activate Silver, Gold, or Platinum, or browse our full service menu first.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => openBooking('Gold membership')}
              className="btn-primary !bg-none !bg-paper !text-purple-deep hover:!bg-white min-h-[50px] px-7 font-medium"
            >
              Enquire on WhatsApp
            </button>
            <Link
              to="/services/"
              className="btn-ghost !text-white !border-white/40 hover:!bg-white/10 min-h-[50px] px-7"
            >
              Browse services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

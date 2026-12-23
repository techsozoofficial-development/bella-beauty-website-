import { useMemo, useRef, useState } from 'react';
import { HeroSparkles, HeroWave, LotusIcon } from '../components/Icons';
import { Ornament } from '../components/Ornament';
import { useSalon } from '../context/SalonContext';
import {
  estimateServices,
  normalizeQuery,
  serviceEntries,
  serviceGroups,
} from '../data/salonMenu';
import { useReveal } from '../hooks/useReveal';

export function ServicesPage() {
  const { chosen, toggleChosen, clearChosen, openBooking } = useSalon();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const normalizedQ = normalizeQuery(query);

  const filteredGroups = useMemo(() => {
    return serviceGroups
      .filter((group) => !categoryFilter || group.title === categoryFilter)
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => item.keywords.includes(normalizedQ)),
      }))
      .filter((group) => group.items.length > 0);
  }, [categoryFilter, normalizedQ]);

  const totalMatches = useMemo(
    () => filteredGroups.reduce((sum, group) => sum + group.items.length, 0),
    [filteredGroups],
  );

  const basketEstimate = useMemo(() => estimateServices(chosen), [chosen]);

  useReveal([categoryFilter, normalizedQ]);

  const clearSearch = () => {
    setQuery('');
    setCategoryFilter('');
    searchRef.current?.focus();
  };

  return (
    <>
      {/* Services Hero */}
      <section className="intro-bg relative isolate overflow-hidden text-center -mt-[80px] min-[761px]:-mt-[96px] pt-[104px] min-[761px]:pt-[134px] pb-[68px] min-[761px]:pb-[96px]">
        {/* Ambient drifting glow orbs */}
        <div
          aria-hidden="true"
          className="anim-hero-orb-a pointer-events-none absolute -left-20 top-[14%] w-[260px] h-[260px] min-[761px]:w-[360px] min-[761px]:h-[360px] rounded-full bg-[#e9c8f4]/40 blur-3xl z-[-1]"
        />
        <div
          aria-hidden="true"
          className="anim-hero-orb-b pointer-events-none absolute -right-16 top-[20%] w-[240px] h-[240px] min-[761px]:w-[340px] min-[761px]:h-[340px] rounded-full bg-[#efd6a8]/32 blur-3xl z-[-1]"
        />

        {/* Decorative framing arch photos on wide screens */}
        <div
          aria-hidden="true"
          style={{ animationDelay: '0.35s' }}
          className="anim-rise hidden min-[1140px]:block pointer-events-none absolute left-[4.5%] top-[146px] w-[148px] aspect-[3/4] rounded-t-full rounded-b-[18px] overflow-hidden border border-white/80 shadow-[0_18px_40px_-14px_rgba(54,24,63,0.2)] -rotate-6 z-[-1]"
        >
          <img
            src="/hair.webp"
            alt=""
            className="anim-portrait w-full h-full object-cover object-center"
          />
        </div>
        <div
          aria-hidden="true"
          style={{ animationDelay: '0.48s' }}
          className="anim-rise hidden min-[1140px]:block pointer-events-none absolute right-[4.5%] top-[156px] w-[144px] aspect-[3/4] rounded-t-full rounded-b-[18px] overflow-hidden border border-white/80 shadow-[0_18px_40px_-14px_rgba(54,24,63,0.2)] rotate-6 z-[-1]"
        >
          <img
            src="/nails.webp"
            alt=""
            className="anim-portrait w-full h-full object-cover object-center"
          />
        </div>

        <div className="salon-wrap max-w-[780px] relative flex flex-col items-center">
          <Ornament />

          <div
            style={{ animationDelay: '0.08s' }}
            className="anim-rise mt-3.5 inline-flex items-center gap-2.5 text-[0.73rem] min-[761px]:text-[0.8rem] uppercase tracking-[0.2em] text-purple-kicker font-bold leading-none"
          >
            <span>Bella Beauty</span>
            <span aria-hidden="true" className="w-1 h-1 rounded-full bg-gold" />
            <span>{serviceGroups.length} Categories</span>
            <span aria-hidden="true" className="hidden min-[440px]:inline-block w-1 h-1 rounded-full bg-gold" />
            <span className="hidden min-[440px]:inline">{serviceEntries.length} Services</span>
          </div>

          <h1 className="relative inline-block mt-4 mb-5 text-[clamp(2.9rem,10.5vw,5.1rem)] leading-[0.96] tracking-[-0.04em] text-heading">
            <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
              <span
                style={{ animationDelay: '0.14s' }}
                className="anim-hero-line block"
              >
                Salon services,
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pr-[0.08em]">
              <em
                style={{ animationDelay: '0.28s' }}
                className="anim-hero-line anim-hero-shimmer inline-block text-purple-em italic pr-[0.04em]"
              >
                crafted for you.
              </em>
            </span>
            <HeroSparkles className="anim-twinkle absolute w-[0.38em] -right-[0.32em] top-[0.92em] text-gold pointer-events-none" />
          </h1>

          <p
            style={{ animationDelay: '0.4s' }}
            className="anim-rise max-w-[56ch] text-[0.98rem] min-[761px]:text-[1.08rem] text-purple-muted leading-[1.68] text-balance"
          >
            Explore bridal makeup, hair styling, facials, nail care, saree draping, and mehendi. Select any services below for an instant price estimate before booking.
          </p>

          {/* Clean 3-step booking guide strip */}
          <div
            style={{ animationDelay: '0.52s' }}
            className="anim-rise mt-7 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-2xl min-[640px]:rounded-full bg-paper/80 backdrop-blur-md border border-[#e7d8ee] px-4 py-2.5 min-[640px]:px-6 min-[640px]:py-2.5 text-[0.82rem] min-[761px]:text-[0.88rem] text-[#49324e] shadow-[0_8px_24px_-14px_rgba(54,24,63,0.16)]"
          >
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="w-5 h-5 rounded-full bg-[#f3e3f8] text-purple text-[0.75rem] font-semibold grid place-items-center">
                1
              </span>
              Pick services
            </span>
            <span aria-hidden="true" className="hidden min-[640px]:inline text-gold">
              •
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="w-5 h-5 rounded-full bg-[#f3e3f8] text-purple text-[0.75rem] font-semibold grid place-items-center">
                2
              </span>
              See live estimate
            </span>
            <span aria-hidden="true" className="hidden min-[640px]:inline text-gold">
              •
            </span>
            <span className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="w-5 h-5 rounded-full bg-[#f3e3f8] text-purple text-[0.75rem] font-semibold grid place-items-center">
                3
              </span>
              Confirm on WhatsApp
            </span>
          </div>
        </div>

        <HeroWave className="absolute right-0 -bottom-px w-full h-[38px] min-[761px]:h-[clamp(46px,4.5vw,72px)] pointer-events-none" />
      </section>

      <section className="salon-wrap max-w-[1120px] text-center pt-[26px] pb-11 min-[761px]:pb-[78px]">
        {/* Quick category pills neatly above the search tools */}
        <div
          aria-label="Filter services by category"
          className="flex flex-wrap items-center justify-center gap-2 mb-5 max-w-[900px] mx-auto"
        >
          <button
            type="button"
            aria-pressed={categoryFilter === ''}
            onClick={() => setCategoryFilter('')}
            className={`rounded-full px-3.5 py-1.5 text-[0.84rem] min-[761px]:text-[0.88rem] border transition-all duration-200 hover:-translate-y-px ${
              categoryFilter === ''
                ? 'bg-purple text-white border-purple shadow-[0_6px_16px_-6px_rgba(105,5,140,0.45)]'
                : 'bg-white border-[#e2cfe7] text-[#49324e] hover:border-purple/50 hover:text-purple'
            }`}
          >
            All
          </button>
          {serviceGroups.map((g) => {
            const active = categoryFilter === g.title;
            return (
              <button
                key={g.title}
                type="button"
                aria-pressed={active}
                onClick={() => setCategoryFilter(active ? '' : g.title)}
                className={`rounded-full px-3.5 py-1.5 text-[0.84rem] min-[761px]:text-[0.88rem] border transition-all duration-200 hover:-translate-y-px ${
                  active
                    ? 'bg-purple text-white border-purple shadow-[0_6px_16px_-6px_rgba(105,5,140,0.45)]'
                    : 'bg-white border-[#e2cfe7] text-[#49324e] hover:border-purple/50 hover:text-purple'
                }`}
              >
                {g.title}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-1 min-[821px]:grid-cols-[1.6fr_1fr] gap-2.5 min-[821px]:gap-3.5 max-w-[780px] mx-auto">
          <input
            ref={searchRef}
            type="search"
            aria-label="Search services"
            placeholder="Search services, e.g. eyebrows"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="field-input rounded-[30px] pl-5 py-2.5 min-[821px]:py-3 min-w-0"
          />
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="field-input rounded-[30px] pl-5 py-2.5 min-[821px]:py-3 min-w-0"
          >
            <option value="">All categories</option>
            {serviceGroups.map((g) => (
              <option key={g.title} value={g.title}>
                {g.title}
              </option>
            ))}
          </select>
        </div>

        <div role="status" className="mt-3.5 mb-[25px] text-[0.94rem] text-purple-soft">
          {totalMatches > 0
            ? `${totalMatches} service${totalMatches === 1 ? '' : 's'} · Select to add to your visit`
            : ''}
        </div>

        {totalMatches === 0 && (
          <div className="my-10">
            No matching services.{' '}
            <button type="button" onClick={clearSearch} className="text-link">
              Show all services
            </button>
          </div>
        )}

        <div>
          {filteredGroups.map((group) => (
            <section
              key={group.title}
              className="reveal text-left border-t border-plum-line py-[21px] pb-6 min-[821px]:pt-[27px] min-[821px]:pb-[38px]"
            >
              <div className="flex items-center gap-3 min-[821px]:gap-4 mb-3.5 min-[821px]:mb-5">
                <span className="w-[46px] h-[46px] min-[821px]:w-[60px] min-[821px]:h-[60px] rounded-full overflow-hidden shrink-0 grid place-items-center bg-gradient-to-br from-[#f2e1f8] to-[#fff4f3] text-[#9655a0]">
                  {group.image ? (
                    <img
                      loading="lazy"
                      src={`/${group.image}.webp`}
                      alt={`${group.title} service`}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <LotusIcon className="w-[35px] h-[31px]" />
                  )}
                </span>
                <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                  <h2 className="text-[2rem] min-[821px]:text-[clamp(2rem,3vw,2.8rem)] m-0">
                    {group.title}
                  </h2>
                  {group.title === 'Makeup' && (
                    <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[0.74rem] font-semibold text-amber-800 whitespace-nowrap">
                      No membership / offer discount
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 min-[821px]:grid-cols-2 gap-2 min-[821px]:gap-x-[22px] min-[821px]:gap-y-2.5">
                {group.items.map((item) => {
                  const selected = chosen.has(item.name);
                  return (
                    <button
                      key={item.name}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleChosen(item.name)}
                      className={`flex items-center gap-2 min-[821px]:gap-[13px] text-left rounded-[14px] min-h-[55px] min-[821px]:min-h-[62px] p-2.5 min-[821px]:px-[15px] min-[821px]:py-3 text-[0.96rem] min-[821px]:text-base border transition-colors ${
                        selected
                          ? 'bg-lilac-tint border-[#9136a6]'
                          : 'bg-white border-[#e9deea] hover:border-[#ad7bbd]'
                      }`}
                    >
                      <span className="min-w-0">
                        {item.label}
                        {item.note && (
                          <small className="block text-purple-soft text-[0.83rem]">
                            {item.note}
                          </small>
                        )}
                      </span>
                      <span className="ml-auto text-right shrink-0 text-[0.87rem] min-[821px]:text-[0.94rem] text-purple tabular-nums max-w-[36%] min-[391px]:max-w-[43%]">
                        {item.rate}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`w-7 h-7 rounded-full grid place-items-center shrink-0 ${
                          selected
                            ? 'bg-purple text-white text-[0.91rem]'
                            : 'bg-[#f7edfa] text-purple text-[1.16rem]'
                        }`}
                      >
                        {selected ? '✓' : '+'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {chosen.size > 0 && (
          <div className="anim-panel sticky bottom-[18px] z-[2] max-w-[540px] mx-auto mt-[22px] flex items-center justify-center gap-2 min-[391px]:gap-3 min-[761px]:gap-6 bg-[#390f49] text-white rounded-[24px] min-[761px]:rounded-[42px] px-3.5 min-[761px]:px-[15px] py-2.5 min-[761px]:py-[9px] text-[0.9rem] min-[761px]:text-base shadow-[0_12px_38px_#2307304d]">
            <span aria-live="polite" className="text-[0.84rem] text-left leading-[1.34] min-w-0">
              {chosen.size} selected
              <strong className="block text-[0.88rem] min-[761px]:text-base">
                {basketEstimate}
              </strong>
            </span>
            <button type="button" onClick={clearChosen} className="underline">
              Clear
            </button>
            <button
              type="button"
              onClick={() => openBooking(Array.from(chosen))}
              className="btn-primary !bg-none !bg-paper !text-purple min-h-[40px] px-2 min-[391px]:px-3 min-[761px]:px-[18px] py-2 min-[761px]:py-2.5 text-[0.82rem] min-[391px]:text-[0.9rem] min-[761px]:text-base"
            >
              Book selected
            </button>
          </div>
        )}
      </section>
    </>
  );
}

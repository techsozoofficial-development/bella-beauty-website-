import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSalon, type BookingDraftValues } from '../context/SalonContext';
import { SALON_WHATSAPP_NUMBER } from '../data/gallery';
import {
  MEMBERSHIP_ENQUIRIES,
  estimateServices,
  normalizeQuery,
  serviceByName,
  serviceGroups,
} from '../data/salonMenu';
import { trackEvent } from '../lib/analytics';
import { isFirebaseConfigured } from '../lib/firebase';
import { submitPublicBookingEnquiry } from '../lib/firestoreDesk';
import { formatLongDate, getTodayIST } from '../utils/format';
import { Modal } from './Modal';

interface PickerGroup {
  title: string;
  items: Array<{ name: string; label: string; rate: string; note: string; keywords: string }>;
}

const MEMBERSHIP_SET = new Set<string>(MEMBERSHIP_ENQUIRIES);

const ALL_PICKER_GROUPS: PickerGroup[] = [
  ...serviceGroups.map((g) => ({
    title: g.title,
    items: g.items.map((item) => ({
      name: item.name,
      label: item.label,
      rate: item.rate,
      note: item.note,
      keywords: item.keywords,
    })),
  })),
  {
    title: 'Membership enquiries',
    items: MEMBERSHIP_ENQUIRIES.map((name) => ({
      name,
      label: name,
      rate: '',
      note: '',
      keywords: normalizeQuery(name),
    })),
  },
];

const EMPTY_VALUES: BookingDraftValues = {
  guest: '',
  phone: '',
  day: '',
  time: '',
  note: '',
};

export function BookingModal() {
  const { activeModal, closeModal, replaceChosenFromBooking } = useSalon();
  const isOpen = activeModal?.kind === 'booking';

  const [selected, setSelected] = useState<string[]>([]);
  const [values, setValues] = useState<BookingDraftValues>(EMPTY_VALUES);
  const [quickQuery, setQuickQuery] = useState('');
  const [pickerOpen, setPickerOpen] = useState(true);
  const [error, setError] = useState('');
  const [previewMessage, setPreviewMessage] = useState<string | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const pickedSummaryRef = useRef<HTMLElement>(null);
  const lastSubmittedKeyRef = useRef<string>('');

  useEffect(() => {
    if (activeModal?.kind !== 'booking') return;
    const initSelected = activeModal.state.selected;
    setSelected(initSelected);
    setValues({ ...EMPTY_VALUES, ...activeModal.state.values });
    setQuickQuery('');
    setPickerOpen(initSelected.length === 0);
    setError('');
    setPreviewMessage(null);
    lastSubmittedKeyRef.current = '';

    const initialOpen: Record<string, boolean> = {};
    for (const group of ALL_PICKER_GROUPS) {
      if (group.items.some((i) => initSelected.includes(i.name))) {
        initialOpen[group.title] = true;
      }
    }
    setOpenGroups(initialOpen);
  }, [activeModal]);

  const normalizedQ = normalizeQuery(quickQuery);

  const visibleGroups = useMemo(() => {
    return ALL_PICKER_GROUPS.map((group) => ({
      ...group,
      matchingItems: group.items.filter((item) => item.keywords.includes(normalizedQ)),
    })).filter((group) => group.matchingItems.length > 0);
  }, [normalizedQ]);

  const needsSchedule =
    selected.length === 0 || selected.some((name) => !MEMBERSHIP_SET.has(name));

  const totalEstimate = useMemo(() => estimateServices(selected), [selected]);

  const toggleItem = (name: string) => {
    setError('');
    if (!selected.includes(name) && selected.length >= 30) {
      setError('Choose up to 30 services per enquiry.');
      return;
    }
    setSelected((prev) => {
      const next = prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name];
      replaceChosenFromBooking(next);
      return next;
    });
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (selected.length === 0) {
      setPickerOpen(true);
      setError('Choose at least one service or membership.');
      return;
    }
    if (!values.guest.trim()) {
      setError('Enter your name.');
      return;
    }
    if (needsSchedule) {
      if (values.time < '09:00' || values.time >= '21:00') {
        setError('Choose a preferred time between 9 AM and 9 PM IST.');
        return;
      }
      if (Date.parse(`${values.day}T${values.time}:00+05:30`) <= Date.now()) {
        setError('Choose a future date and time between 9 AM and 9 PM IST.');
        return;
      }
    }

    const msg = [
      'Hello Bella Beauty Salon,',
      `I’m ${values.guest.trim()} (+91 ${values.phone}).`,
      'I’m interested in:',
      ...selected.map((s) => {
        const entry = serviceByName.get(s);
        return `• ${s}${entry ? ` — ${entry.rate}` : ''}`;
      }),
      needsSchedule ? `Service estimate: ${estimateServices(selected)}` : '',
      needsSchedule
        ? `Preferred visit: ${formatLongDate(values.day)} at ${values.time} IST.`
        : '',
      values.note.trim(),
      needsSchedule
        ? 'Please confirm availability and pricing.'
        : 'Please share the membership details.',
    ]
      .filter(Boolean)
      .join('\n');

    setPreviewMessage(msg);
    trackEvent('booking_enquiry_preview', { item_count: selected.length });
    if (isFirebaseConfigured) {
      const payload = {
        name: values.guest.trim(),
        phone: values.phone.trim(),
        services: selected.slice(0, 30),
        date: needsSchedule ? values.day : '',
        time: needsSchedule ? values.time : '',
        notes: values.note.trim(),
      };
      const payloadKey = JSON.stringify(payload);
      if (payloadKey !== lastSubmittedKeyRef.current) {
        lastSubmittedKeyRef.current = payloadKey;
        void submitPublicBookingEnquiry(payload).catch((err: unknown) => {
          // Allow retry if the write failed; keep WhatsApp flow non-blocking
          lastSubmittedKeyRef.current = '';
          console.warn('Could not save booking enquiry to Firestore:', err);
        });
      }
    }
  };

  const today = getTodayIST();

  return (
    <Modal
      open={isOpen}
      onClose={closeModal}
      labelledBy="bookingModalTitle"
      className="w-[min(620px,94vw)]"
    >
      {previewMessage !== null ? (
        <div className="p-[26px_22px] min-[761px]:p-8">
          <h2 id="bookingModalTitle" className="text-[2rem] min-[381px]:text-[2.5rem] mr-4 mb-3.5">
            Your enquiry
          </h2>
          <p className="whitespace-pre-line p-[18px] bg-[#f4eafa] rounded-xl mb-[18px] break-words text-ink">
            {previewMessage}
          </p>
          <p className="text-[#645368]">
            Send this draft in WhatsApp. Your slot is confirmed only after the salon replies.
          </p>
          <a
            href={`https://wa.me/${SALON_WHATSAPP_NUMBER}?text=${encodeURIComponent(previewMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('booking_whatsapp_open', { item_count: selected.length })}
            className="btn-primary w-full mt-[22px]"
          >
            Open WhatsApp
          </a>
          <button
            type="button"
            onClick={() => setPreviewMessage(null)}
            className="btn-ghost w-full mt-3"
          >
            Edit enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-[28px_16px] min-[761px]:p-[36px_32px_32px]">
          <h2 id="bookingModalTitle" className="text-[2rem] min-[381px]:text-[2.5rem] mr-4 mb-3.5">
            Plan your visit
          </h2>
          <p className="text-[#645368]">
            Choose your services. We’ll confirm availability on WhatsApp.
          </p>

          <details
            open={pickerOpen}
            onToggle={(e) => setPickerOpen((e.currentTarget as HTMLDetailsElement).open)}
            className="mt-[18px] mb-1 px-2.5 min-[761px]:px-[15px] border border-plum-border rounded-[14px] bg-white"
          >
            <summary
              ref={pickedSummaryRef}
              className="cursor-pointer flex items-center justify-between gap-3.5 list-none py-3 text-base text-purple faq-item"
            >
              <span className="truncate">
                {selected.length > 0 ? selected.join(', ') : 'Choose services'}
              </span>
              <span className="text-xl shrink-0" aria-hidden="true">
                {pickerOpen ? '−' : '+'}
              </span>
            </summary>

            <input
              type="search"
              aria-label="Search the booking menu"
              placeholder="Find a service"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.preventDefault();
              }}
              className="field-input rounded-[30px] pl-5 py-2 mb-1.5"
            />

            <div className="max-h-[min(35dvh,355px)] overflow-auto overscroll-contain pr-1.5">
              {visibleGroups.map((group) => {
                const hasChecked = group.matchingItems.some((item) =>
                  selected.includes(item.name),
                );
                const isGroupOpen = normalizedQ ? true : Boolean(openGroups[group.title] ?? hasChecked);

                return (
                  <details
                    key={group.title}
                    open={isGroupOpen}
                    onToggle={(e) => {
                      if (normalizedQ) return;
                      const nextOpen = (e.currentTarget as HTMLDetailsElement).open;
                      setOpenGroups((prev) => ({ ...prev, [group.title]: nextOpen }));
                    }}
                    className="border-b border-[#dccbe0] last:border-b-0"
                  >
                    <summary
                      className={`cursor-pointer flex justify-between items-center gap-3.5 list-none py-3 text-purple-dark ${
                        isGroupOpen ? 'font-bold' : ''
                      }`}
                    >
                      <span>{group.title}</span>
                      <span className="text-purple text-lg" aria-hidden="true">
                        {isGroupOpen ? '−' : '+'}
                      </span>
                    </summary>

                    <div className="space-y-1 pb-2">
                      {group.matchingItems.map((item) => {
                        const checked = selected.includes(item.name);
                        return (
                          <label
                            key={item.name}
                            className={`flex items-center gap-2 min-[761px]:gap-[13px] text-left cursor-pointer text-[0.92rem] min-[761px]:text-[0.96rem] px-1 min-[761px]:px-2 py-2.5 rounded-[9px] border ${
                              checked
                                ? 'bg-lilac-tint border-[#9136a6]'
                                : 'border-transparent hover:bg-[#faf5fc]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              name="item"
                              value={item.name}
                              checked={checked}
                              onChange={() => toggleItem(item.name)}
                              className="w-4 h-4 shrink-0 accent-purple m-0"
                            />
                            <span className="min-w-0">
                              {item.label}
                              {item.note && (
                                <small className="block text-purple-soft text-[0.83rem]">
                                  {item.note}
                                </small>
                              )}
                            </span>
                            {item.rate && (
                              <span className="ml-auto text-right shrink-0 text-[0.87rem] min-[761px]:text-[0.94rem] text-purple tabular-nums max-w-[36%] min-[391px]:max-w-[43%]">
                                {item.rate}
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </details>
                );
              })}

              {visibleGroups.length === 0 && (
                <p className="py-4 text-center text-[#645368]">No matching services</p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setPickerOpen(false);
                pickedSummaryRef.current?.focus();
              }}
              className="text-link py-2.5 pb-3.5 text-sm"
            >
              Done choosing
            </button>
          </details>

          {totalEstimate && (
            <p aria-live="polite" className="text-[0.94rem] text-purple mt-[9px]">
              Service estimate · {totalEstimate}
            </p>
          )}

          <div className="grid grid-cols-1 min-[381px]:grid-cols-2 gap-x-2 min-[761px]:gap-x-[15px]">
            <label className="block mt-3.5 min-w-0 text-[0.91rem] min-[761px]:text-base">
              Name
              <input
                type="text"
                autoComplete="name"
                name="guest"
                maxLength={60}
                required
                placeholder="Your name"
                value={values.guest}
                onChange={(e) => setValues((prev) => ({ ...prev, guest: e.target.value }))}
                className="field-input mt-[5px] min-w-0"
              />
            </label>

            <label className="block mt-3.5 min-w-0 text-[0.91rem] min-[761px]:text-base">
              Mobile (+91)
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                pattern="[6-9][0-9]{9}"
                title="Enter a 10-digit Indian mobile number"
                name="phone"
                required
                placeholder="10 digits"
                value={values.phone}
                onChange={(e) => setValues((prev) => ({ ...prev, phone: e.target.value }))}
                className="field-input mt-[5px] min-w-0"
              />
            </label>

            {needsSchedule && (
              <>
                <label className="block mt-3.5 min-w-0 text-[0.91rem] min-[761px]:text-base">
                  Preferred date
                  <input
                    type="date"
                    name="day"
                    min={today}
                    required
                    value={values.day}
                    onChange={(e) => setValues((prev) => ({ ...prev, day: e.target.value }))}
                    className="field-input mt-[5px] min-w-0 min-h-[47px]"
                  />
                </label>

                <label className="block mt-3.5 min-w-0 text-[0.91rem] min-[761px]:text-base">
                  Time (IST, 9 AM – 9 PM)
                  <input
                    type="time"
                    name="time"
                    min="09:00"
                    max="20:59"
                    required
                    value={values.time}
                    onChange={(e) => setValues((prev) => ({ ...prev, time: e.target.value }))}
                    className="field-input mt-[5px] min-w-0 min-h-[47px]"
                  />
                </label>
              </>
            )}
          </div>

          <label className="block mt-3.5">
            Special request (optional)
            <textarea
              name="note"
              maxLength={400}
              rows={2}
              placeholder="Occasion, style or pricing questions"
              value={values.note}
              onChange={(e) => setValues((prev) => ({ ...prev, note: e.target.value }))}
              className="field-input mt-[5px]"
            />
          </label>

          {error && (
            <p role="alert" className="text-rose-error mt-3 text-sm">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full mt-[22px]">
            Preview enquiry
          </button>
        </form>
      )}
    </Modal>
  );
}

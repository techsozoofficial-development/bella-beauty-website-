import { useEffect, useState, type FormEvent } from 'react';
import { Modal } from '../Modal';
import { ServiceOptions } from './DeskShared';
import type { Appointment, Customer } from './types';

interface DeskAppointmentModalProps {
  open: boolean;
  today: string;
  initialCustomerId?: number;
  people: Customer[];
  visits: Appointment[];
  onClose: () => void;
  onAddCustomer: () => void;
  onSave: (appointment: Appointment) => void;
}

export function DeskAppointmentModal({
  open,
  today,
  initialCustomerId,
  people,
  visits,
  onClose,
  onAddCustomer,
  onSave,
}: DeskAppointmentModalProps) {
  const [customerId, setCustomerId] = useState(0);
  const [service, setService] = useState('');
  const [day, setDay] = useState(today);
  const [time, setTime] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setCustomerId(initialCustomerId ?? 0);
    setService('');
    setDay(today);
    setTime('');
    setError('');
  }, [open, initialCustomerId, today]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (Date.parse(`${day}T${time}:00+05:30`) <= Date.now()) {
      setError('Choose a future date and time.');
      return;
    }
    if (
      visits.some(
        (a) =>
          a.day === day && a.time === time && a.id === customerId && a.status !== 'Cancelled',
      )
    ) {
      setError('This customer already has a visit at that time.');
      return;
    }
    onSave({ id: customerId, service, day, time, status: 'Confirmed' });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="deskAppointmentTitle"
      className="w-[min(520px,95vw)] bg-white"
      closeLabel="Close"
    >
      <div className="p-[35px_18px_20px] min-[681px]:p-8">
        <h2 id="deskAppointmentTitle" className="text-[2rem] mb-5">
          Add appointment
        </h2>
        <form onSubmit={handleSubmit}>
          <label className="block mt-4 text-[0.92rem]">
            Customer
            <select
              value={customerId}
              onChange={(e) => setCustomerId(Number(e.target.value))}
              className="field-input mt-1.5 p-[11px] mb-3"
            >
              {people.map((c, i) => (
                <option key={`${i}-${c.phone}`} value={i}>
                  {c.name} · {c.phone}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onAddCustomer}
            className="text-[#740c91] underline underline-offset-4"
          >
            New customer
          </button>

          <label className="block mt-4 text-[0.92rem]">
            Service
            <select
              required
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="field-input mt-1.5 p-[11px]"
            >
              <ServiceOptions />
            </select>
          </label>

          <div className="grid grid-cols-1 min-[681px]:grid-cols-2 gap-x-3">
            <label className="block mt-4 text-[0.92rem]">
              Date
              <input
                type="date"
                min={today}
                required
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="field-input mt-1.5 p-[11px]"
              />
            </label>

            <label className="block mt-4 text-[0.92rem]">
              Time (IST)
              <input
                type="time"
                min="09:00"
                max="20:59"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="field-input mt-1.5 p-[11px]"
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="text-[#a4223c] text-sm mt-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary w-full min-h-[45px] py-2.5 px-5 mt-6 mb-3"
          >
            Save appointment
          </button>
        </form>
      </div>
    </Modal>
  );
}

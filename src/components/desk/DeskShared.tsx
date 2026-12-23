import { serviceGroups } from '../../data/salonMenu';
import { formatCurrency, formatDateLabel } from '../../utils/format';
import { APPOINTMENT_STATUSES } from './deskHelpers';
import type { Appointment, AppointmentStatus, Bill, Customer } from './types';

export function ServiceOptions() {
  return (
    <>
      <option value="" disabled>
        Choose service
      </option>
      {serviceGroups.map(({ title, items }) => (
        <optgroup key={title} label={title}>
          {items.map(({ name, rate }) => (
            <option key={name} value={name}>
              {name} · {rate}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}

export function AgendaTable({
  list,
  allVisits,
  people,
  onOpenProfile,
  onStatusChange,
  onBillVisit,
  onViewReceipt,
}: {
  list: Appointment[];
  allVisits: Appointment[];
  people: Customer[];
  onOpenProfile: (customerId: number) => void;
  onStatusChange: (visitIndex: number, status: AppointmentStatus) => void;
  onBillVisit: (visitIndex: number) => void;
  onViewReceipt: (billIndex: number) => void;
}) {
  const sorted = [...list].sort((a, b) =>
    `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`),
  );

  return (
    <div className="overflow-visible min-[761px]:overflow-x-auto">
      <table className="desk-table border-collapse w-full whitespace-nowrap text-left text-[0.96rem]">
        <thead>
          <tr>
            <th className="text-[#735a77] text-[0.88rem] py-3.5 pr-3.5 border-b border-[#f1eaf3]">
              Date &amp; time
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]">
              Customer
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]">
              Service
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]">
              Status
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((visit) => {
            const visitIndex = allVisits.indexOf(visit);
            return (
              <tr key={`${visitIndex}-${visit.day}-${visit.time}`} className="last:[&>td]:border-b-0">
                <td
                  data-label="Date & time"
                  className="py-3.5 pr-3.5 border-b border-[#f1eaf3]"
                >
                  {formatDateLabel(visit.day)} · {visit.time}
                </td>
                <td data-label="Customer" className="p-3.5 border-b border-[#f1eaf3]">
                  <button
                    type="button"
                    onClick={() => onOpenProfile(visit.id)}
                    className="text-[#740c91] underline underline-offset-4"
                  >
                    {people[visit.id]?.name ?? 'Unknown'}
                  </button>
                </td>
                <td data-label="Service" className="p-3.5 border-b border-[#f1eaf3]">
                  {visit.service}
                </td>
                <td data-label="Status" className="p-3.5 border-b border-[#f1eaf3]">
                  <select
                    aria-label="Appointment status"
                    disabled={visit.billed != null}
                    value={visit.status}
                    onChange={(e) =>
                      onStatusChange(visitIndex, e.target.value as AppointmentStatus)
                    }
                    className="field-input w-auto text-[0.94rem] py-[7px] pl-[11px] pr-8 m-0"
                  >
                    {APPOINTMENT_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
                <td data-label="" className="p-3.5 border-b border-[#f1eaf3]">
                  {visit.billed != null ? (
                    <button
                      type="button"
                      onClick={() => onViewReceipt(visit.billed!)}
                      className="text-[#740c91] underline underline-offset-4"
                    >
                      View bill
                    </button>
                  ) : visit.status === 'Cancelled' ? null : (
                    <button
                      type="button"
                      onClick={() => onBillVisit(visitIndex)}
                      className="text-[#740c91] underline underline-offset-4"
                    >
                      Bill visit
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {sorted.length === 0 && (
        <p className="text-[#756779] text-[0.94rem] my-3">No records to show.</p>
      )}
    </div>
  );
}

export function BillsTable({
  list,
  allBills,
  people,
  onOpenProfile,
  onViewReceipt,
}: {
  list: Bill[];
  allBills: Bill[];
  people: Customer[];
  onOpenProfile: (customerId: number) => void;
  onViewReceipt: (billIndex: number) => void;
}) {
  const reversed = [...list].reverse();

  return (
    <div className="overflow-visible min-[761px]:overflow-x-auto">
      <table className="desk-table border-collapse w-full whitespace-nowrap text-left text-[0.96rem]">
        <thead>
          <tr>
            <th className="text-[#735a77] text-[0.88rem] py-3.5 pr-3.5 border-b border-[#f1eaf3]">
              Bill
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]">
              Date
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]">
              Customer
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]">
              Services
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]">
              Paid
            </th>
            <th className="text-[#735a77] text-[0.88rem] p-3.5 border-b border-[#f1eaf3]" />
          </tr>
        </thead>
        <tbody>
          {reversed.map((bill) => {
            const billIndex = allBills.indexOf(bill);
            return (
              <tr key={bill.number} className="last:[&>td]:border-b-0">
                <td data-label="Bill" className="py-3.5 pr-3.5 border-b border-[#f1eaf3]">
                  {bill.number}
                </td>
                <td data-label="Date" className="p-3.5 border-b border-[#f1eaf3]">
                  {formatDateLabel(bill.day)}
                </td>
                <td data-label="Customer" className="p-3.5 border-b border-[#f1eaf3]">
                  <button
                    type="button"
                    onClick={() => onOpenProfile(bill.id)}
                    className="text-[#740c91] underline underline-offset-4"
                  >
                    {people[bill.id]?.name ?? bill.customer.name}
                  </button>
                </td>
                <td data-label="Services" className="p-3.5 border-b border-[#f1eaf3]">
                  {bill.items.map((r) => r.name).join(', ')}
                </td>
                <td data-label="Paid" className="p-3.5 border-b border-[#f1eaf3]">
                  {formatCurrency(bill.total)}
                </td>
                <td data-label="" className="p-3.5 border-b border-[#f1eaf3]">
                  <button
                    type="button"
                    onClick={() => onViewReceipt(billIndex)}
                    className="text-[#740c91] underline underline-offset-4"
                  >
                    View bill
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {reversed.length === 0 && (
        <p className="text-[#756779] text-[0.94rem] my-3">No records to show.</p>
      )}
    </div>
  );
}

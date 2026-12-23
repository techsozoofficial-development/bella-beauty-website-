import { Link } from 'react-router-dom';
import { Ornament } from '../components/Ornament';
import { SALON_PHONE, SALON_PHONE_HREF } from '../data/gallery';
import { useReveal } from '../hooks/useReveal';

export function AboutPage() {
  useReveal([]);

  return (
    <>
      <section className="salon-wrap grid grid-cols-1 min-[761px]:grid-cols-2 items-center gap-0 min-[761px]:gap-[4%] min-[951px]:gap-[7%] pt-[30px] pb-0 min-[761px]:py-[72px]">
        <div className="reveal-left overflow-hidden rounded-t-[46%] rounded-b-[4px]">
          <img
            src="/studio.webp"
            alt="Blush application during a makeup session"
            className="w-full block aspect-square object-cover object-center"
          />
        </div>
        <div className="reveal-right py-9 px-[1%] pb-11 min-[761px]:py-[5%] min-[761px]:pr-[4%] min-[761px]:pl-0">
          <span className="text-[0.82rem] tracking-[0.15em] font-bold uppercase text-purple-kicker">
            About Bella Beauty
          </span>
          <h1 className="text-[2.8rem] min-[761px]:text-[clamp(3.6rem,5.5vw,6rem)] mt-[15px] mb-[22px] leading-none">
            Beauty in <em className="text-purple-em italic">Srirangam.</em>
          </h1>
          <p className="text-[1rem] min-[761px]:text-[1.07rem] text-purple-muted leading-[1.65]">
            At Bella Beauty Salon in Ranga Nagar, we work with you on the details that make a look your own. That might mean keeping your natural waves, choosing a lip colour to match your saree or finding a comfortable way to wear jasmine in your hair.
          </p>
          <p className="text-[1rem] min-[761px]:text-[1.07rem] text-purple-muted leading-[1.65] mt-4">
            Visit for a haircut, a facial or nail care, or plan your bridal makeup, hairstyle, mehendi and saree draping together.
          </p>
          <Link to="/services/" className="btn-primary mt-6">
            Browse services
          </Link>
        </div>
      </section>

      <section className="bg-lavender-bg text-center pt-[62px] pb-11 min-[761px]:pb-[78px]">
        <Ornament />
        <h2 className="reveal text-[2.85rem] min-[761px]:text-[clamp(3rem,4.55vw,5.4rem)] mt-1 mb-[22px] min-[761px]:mt-[7px] min-[761px]:mb-8">
          Before <em className="text-purple-em italic">your visit</em>
        </h2>

        <div className="max-w-[740px] w-[90%] mx-auto text-left">
          <details className="reveal faq-item border-b border-[#dccbe0]">
            <summary className="cursor-pointer flex justify-between items-center gap-3.5 list-none py-[18px] text-[1.1rem]">
              How do I confirm a booking?
            </summary>
            <p className="accordion-body text-[1rem] min-[761px]:text-[1.07rem] text-purple-muted leading-[1.65] pr-5 pb-[22px]">
              Choose your services, preferred date and time. Review your enquiry and send it through WhatsApp. The salon will reply to confirm availability.
            </p>
          </details>

          <details className="reveal faq-item border-b border-[#dccbe0]">
            <summary className="cursor-pointer flex justify-between items-center gap-3.5 list-none py-[18px] text-[1.1rem]">
              What should I share for bridal makeup?
            </summary>
            <p className="accordion-body text-[1rem] min-[761px]:text-[1.07rem] text-purple-muted leading-[1.65] pr-5 pb-[22px]">
              Include your ceremony time, venue and when you need to be ready. Share your outfit colours and reference photos in the WhatsApp chat.
            </p>
          </details>

          <details className="reveal faq-item border-b border-[#dccbe0]">
            <summary className="cursor-pointer flex justify-between items-center gap-3.5 list-none py-[18px] text-[1.1rem]">
              Do memberships cover makeup services?
            </summary>
            <p className="accordion-body text-[1rem] min-[761px]:text-[1.07rem] text-purple-muted leading-[1.65] pr-5 pb-[22px]">
              No. Silver, Gold and Platinum plans and special offers cover hair, facials, threading, waxing, bleach, nail care, mehendi and saree draping for 12 months. Makeup services are excluded.{' '}
              <Link to="/memberships/" className="text-link">
                Compare plans
              </Link>
            </p>
          </details>

          <details className="reveal faq-item border-b border-[#dccbe0]">
            <summary className="cursor-pointer flex justify-between items-center gap-3.5 list-none py-[18px] text-[1.1rem]">
              How do I check prices?
            </summary>
            <p className="accordion-body text-[1rem] min-[761px]:text-[1.07rem] text-purple-muted leading-[1.65] pr-5 pb-[22px]">
              See the{' '}
              <Link to="/services/" className="text-link">
                service menu
              </Link>{' '}
              for listed prices. For a custom quote, include your requirements in the booking notes. You can also call{' '}
              <a href={SALON_PHONE_HREF} className="hover:underline">
                {SALON_PHONE}
              </a>
              .
            </p>
          </details>
        </div>
      </section>
    </>
  );
}

"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { Combo, type Choice } from "@/components/Combo";
import { addressLine, type Office } from "@/lib/office";
import { realNumber } from "@/lib/phone";

/** Where the country a visitor picks is kept, for this visit only, so the form and the assistant follow it. */
export const CHOSEN = "country";

type Props = {
  /** The office of each country, and the general contact (with no country). */
  offices: Office[];
  /** The country of the connection when the page was asked for. */
  guess: string;
  /** The countries with a company, and one row for everywhere else. */
  countries: Choice[];
  words: { title: string; country: string; all: string; email: string; call: string; noMatch: string; clear: string };
  styles: Record<string, string>;
};

export function NearestOffice({ offices, countries, guess, words, styles }: Props) {
  const [country, setCountry] = useState(guess);
  // A country chosen earlier in this visit comes back.
  useEffect(() => {
    const follow = () => setCountry(sessionStorage.getItem(CHOSEN) ?? guess);
    follow();
    // Chosen in the assistant while this page is open.
    addEventListener(CHOSEN, follow);
    return () => removeEventListener(CHOSEN, follow);
  }, [guess]);
  const office = offices.find((o) => o.country === country) ?? offices.find((o) => !o.country)!;
  const pick = (value: string) => {
    setCountry(value);
    sessionStorage.setItem(CHOSEN, value);
    dispatchEvent(new Event(CHOSEN));
  };
  const line = addressLine(office);
  return (
    <div className={styles.nearest} id="office">
      <div className={styles.which}>
        <h2>{words.title}</h2>
        <div className={styles.country}>
          <Combo aria-label={words.country} value={country} onChange={pick} options={countries} placeholder={words.country} words={{ none: words.noMatch, clear: words.clear, open: words.country }} />
        </div>
      </div>
      <p className={styles.company}>{office.company}</p>
      <ul className={styles.reach} data-opening>
        <li>
          <a href={`mailto:${office.email}`}>
            <Icon name="contact" size={20} />
            {words.email}
          </a>
        </li>
        {office.phone ? (
          <li>
            {realNumber(office.phone) ? (
              <a href={`tel:${office.phone.replace(/[^+\d]/g, "")}`}>
                <Icon name="phone" size={20} />
                {words.call}
              </a>
            ) : (
              <span>
                <Icon name="phone" size={20} />
                {office.phone}
              </span>
            )}
          </li>
        ) : null}
        {realNumber(office.whatsapp) ? (
          <li>
            <a href={`https://wa.me/${office.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener">
              <Icon name="whatsapp" size={20} />
              WhatsApp
            </a>
          </li>
        ) : null}
      </ul>
      <div className={styles.facts}>
        <p>
          <Icon name="mail" size={18} />
          {office.email}
        </p>
        {line ? (
          <p>
            <Icon name="pin" size={18} />
            {line}
          </p>
        ) : null}
        {office.phone && realNumber(office.phone) ? (
          <p>
            <Icon name="phone" size={18} />
            {office.phone}
          </p>
        ) : null}
        {office.hours ? (
          <p>
            <Icon name="clock" size={18} />
            {office.hours}
          </p>
        ) : null}
      </div>
      <a className={styles.all} href="#offices">{words.all} ↓</a>
    </div>
  );
}

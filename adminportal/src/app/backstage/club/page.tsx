"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { LightArt } from '@/components/brand/LightArt';
import { Picture } from '@/components/brand/Picture';
import { useMyClub } from '@/components/backstage/AccessContext';
import { Member, useBackstageApi, useLoaded, useUploadedPicture } from '@/components/backstage/api';
import {
  Choice, Field, LongField, PictureButton, SaveBar, Section, Tick, usePickedPicture,
} from '@/components/backstage/fields';
import { toClock, toSeconds } from '@/components/backstage/night';
import { DRESS_CODES, PROVINCES } from '@/components/backstage/options';
import { Team } from '@/components/backstage/Team';
import styles from '@/components/backstage/backstage.module.css';
import { useNearMe } from '@/components/public/NearMe';

interface Club {
  id: string;
  name: string;
  description?: string;
  email?: string;
  phone?: string;
  website?: string;
  logo?: string;
  coverImage?: string;
  logoUrl?: string;
  coverImageUrl?: string;
  openingTime?: number;
  closingTime?: number;
  dressCode?: number;
  hasParking: boolean;
  hasVipArea: boolean;
  capacity?: number;
  facebookLink?: string;
  instagramLink?: string;
  twitterLink?: string;
  tiktokLink?: string;
  province?: number;
  address?: { addressLine1?: string; suburb?: string; town?: string; latitude?: number; longitude?: number };
}

const PROPERTIES =
  'id name description email phone website logo coverImage logoUrl coverImageUrl openingTime closingTime dressCode hasParking hasVipArea capacity facebookLink instagramLink twitterLink tiktokLink province address { id addressLine1 suburb town latitude longitude }';

const toForm = (club: Club) => ({
  name: club.name,
  description: club.description ?? '',
  email: club.email ?? '',
  phone: club.phone ?? '',
  website: club.website ?? '',
  opens: toClock(club.openingTime),
  closes: toClock(club.closingTime),
  dressCode: club.dressCode ?? undefined,
  hasParking: club.hasParking,
  hasVipArea: club.hasVipArea,
  capacity: club.capacity == null ? '' : String(club.capacity),
  facebookLink: club.facebookLink ?? '',
  instagramLink: club.instagramLink ?? '',
  twitterLink: club.twitterLink ?? '',
  tiktokLink: club.tiktokLink ?? '',
  province: club.province ?? undefined,
  street: club.address?.addressLine1 ?? '',
  suburb: club.address?.suburb ?? '',
  town: club.address?.town ?? '',
  latitude: club.address?.latitude ?? undefined,
  longitude: club.address?.longitude ?? undefined,
});

type ClubForm = ReturnType<typeof toForm>;

const orNull = (text: string) => text.trim() || null;

const hasAddress = ({ street, suburb, town, latitude }: ClubForm) => Boolean(street || suburb || town || latitude != null);

const toValues = (form: ClubForm) => ({
  name: form.name.trim(),
  description: orNull(form.description),
  email: orNull(form.email),
  phone: orNull(form.phone),
  website: orNull(form.website),
  openingTime: toSeconds(form.opens),
  closingTime: toSeconds(form.closes),
  dressCode: form.dressCode ?? null,
  hasParking: form.hasParking,
  hasVipArea: form.hasVipArea,
  capacity: form.capacity ? Number(form.capacity) : null,
  facebookLink: orNull(form.facebookLink),
  instagramLink: orNull(form.instagramLink),
  twitterLink: orNull(form.twitterLink),
  tiktokLink: orNull(form.tiktokLink),
  province: form.province ?? null,
  ...(hasAddress(form) && {
    address: {
      addressLine1: form.street.trim(),
      suburb: orNull(form.suburb),
      town: orNull(form.town),
      latitude: form.latitude ?? null,
      longitude: form.longitude ?? null,
    },
  }),
});

export default function ClubPage() {
  const api = useBackstageApi();
  const { clubId, isOwner } = useMyClub();
  const load = useCallback(async () => {
    const [club, members] = await Promise.all([
      api.get<Club>('Club', clubId, PROPERTIES),
      api.getAll<Member>('ClubMember', 'id role person { id fullName emailAddress1 mobileNumber1 }', undefined, 'role asc'),
    ]);
    return { club, members };
  }, [api, clubId]);
  const { data, error, reload } = useLoaded(load);

  const [form, setForm] = useState<ClubForm>();
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string>();
  const cover = usePickedPicture();
  const logo = usePickedPicture();
  const uploadedCover = useUploadedPicture(data?.club.coverImage);
  const uploadedLogo = useUploadedPicture(data?.club.logo);
  const { position, locating, problem: locationProblem, locate } = useNearMe();
  const saved = useRef('');

  // Adding somebody to the team loads the club again: keep what is being typed.
  useEffect(() => {
    if (!data) return;
    const next = toForm(data.club);
    setForm((current) => (current && JSON.stringify(current) !== saved.current ? current : next));
    saved.current = JSON.stringify(next);
  }, [data]);

  useEffect(() => {
    if (position) setForm((current) => current && { ...current, ...position });
  }, [position]);

  if (error && !data)
    return (
      <main className={styles.waiting}>
        <h1>Your club did not load</h1>
        <p>{error}</p>
        <button type="button" className={styles.primary} onClick={reload}>Try again</button>
      </main>
    );
  if (!data || !form) return <main className={styles.main} aria-busy="true" />;

  const { club, members } = data;
  const change = (part: Partial<ClubForm>) => setForm({ ...form, ...part });
  const changed = JSON.stringify(form) !== saved.current || Boolean(cover.file || logo.file);
  const coverPicture = cover.url ?? uploadedCover ?? club.coverImageUrl;
  const logoPicture = logo.url ?? uploadedLogo ?? club.logoUrl;
  const onMap = form.latitude != null && form.longitude != null;

  const undo = () => {
    setForm(toForm(club));
    cover.pick(undefined);
    logo.pick(undefined);
    setProblem(undefined);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setProblem(undefined);
    try {
      await api.save('Club', { id: clubId, ...toValues(form) });
      saved.current = JSON.stringify(form);
      if (cover.file) await api.uploadPicture('Club', clubId, 'CoverImage', cover.file);
      if (logo.file) await api.uploadPicture('Club', clubId, 'Logo', logo.file);
      cover.pick(undefined);
      logo.pick(undefined);
      await reload();
    } catch (failure) {
      setProblem((failure as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const text = (name: 'email' | 'phone' | 'website' | 'facebookLink' | 'instagramLink' | 'twitterLink' | 'tiktokLink' | 'suburb' | 'town' | 'opens' | 'closes' | 'capacity' | 'street') => ({
    value: form[name],
    onChange: (value: string) => change({ [name]: value }),
  });

  return (
    <main className={styles.main}>
      <form onSubmit={save}>
        <fieldset disabled={!isOwner} className={styles.bare}>
          <section className={`${styles.headline} ${styles.clubFront}`}>
            <Picture src={coverPicture} fallback={<LightArt seed={clubId} width={1440} height={640} moving />} />
            <div className={styles.headlineText}>
              <div className={styles.mark}>
                <Picture src={logoPicture} alt="Your logo" fallback={<LightArt seed={`${clubId}logo`} width={100} height={100} />} />
              </div>
              <label className={styles.title}>
                <span className={styles.hidden}>Name of the club</span>
                <textarea
                  rows={1}
                  required
                  maxLength={200}
                  value={form.name}
                  onChange={(e) => change({ name: e.target.value.replace(/\n/g, ' ') })}
                  onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                />
              </label>
              <div className={styles.actions}>
                {isOwner && <PictureButton onPick={cover.pick}>{coverPicture ? 'Change cover' : 'Add a cover photo'}</PictureButton>}
                {isOwner && <PictureButton onPick={logo.pick}>{logoPicture ? 'Change logo' : 'Add your logo'}</PictureButton>}
                <a href={`/clubs/${clubId}`} target="_blank" rel="noreferrer" className={styles.plain}>See it as a customer</a>
              </div>
              {!isOwner && <p className={styles.soft}>Only the owner can change the club.</p>}
            </div>
          </section>

          <div className={styles.pair}>
            <Section title="Your place">
              <div className={styles.fields}>
                <LongField label="What makes it special" maxLength={2000} value={form.description} onChange={(description) => change({ description })} />
                <Field label="Opens" type="time" {...text('opens')} />
                <Field label="Closes" type="time" {...text('closes')} />
                <Choice label="Dress code" options={DRESS_CODES} value={form.dressCode} onChange={(dressCode) => change({ dressCode })} />
                <Field label="How many people fit" type="number" min={1} step={1} inputMode="numeric" {...text('capacity')} />
                <div className={styles.ticks}>
                  <Tick label="Parking" checked={form.hasParking} onChange={(hasParking) => change({ hasParking })} />
                  <Tick label="VIP area" checked={form.hasVipArea} onChange={(hasVipArea) => change({ hasVipArea })} />
                </div>
              </div>
            </Section>

            <Section title="Where people find you">
              <div className={styles.fields}>
                <Field label="Street address" className={styles.wide} required={hasAddress(form)} maxLength={200} autoComplete="street-address" {...text('street')} />
                <Field label="Suburb" maxLength={100} {...text('suburb')} />
                <Field label="Town" maxLength={100} {...text('town')} />
                <label className={styles.field}>
                  <span>Province</span>
                  <select value={form.province ?? ''} onChange={(e) => change({ province: Number(e.target.value) || undefined })}>
                    <option value="">Choose</option>
                    {PROVINCES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <div className={`${styles.map} ${styles.wide}`}>
                  <p>
                    {onMap
                      ? <>You show up in &ldquo;near me&rdquo;. <a href={`https://www.google.com/maps/search/?api=1&query=${form.latitude},${form.longitude}`} target="_blank" rel="noreferrer">Check the spot on the map</a></>
                      : 'You do not show up in “near me” yet. Stand in your club and press the button.'}
                  </p>
                  {isOwner && (
                    <button type="button" className={styles.quiet} disabled={locating} onClick={() => locate()}>
                      {locating ? 'Finding you' : 'I am at the club now'}
                    </button>
                  )}
                  {locationProblem && <p role="alert">{locationProblem}</p>}
                </div>
              </div>
            </Section>

            <Section title="How people reach you" wide>
              <div className={styles.fields}>
                <Field label="Phone" type="tel" maxLength={50} {...text('phone')} />
                <Field label="Email" type="email" maxLength={200} {...text('email')} />
                <Field label="Website" type="url" placeholder="https://" maxLength={500} {...text('website')} />
                <Field label="Instagram" type="url" placeholder="https://" maxLength={500} {...text('instagramLink')} />
                <Field label="TikTok" type="url" placeholder="https://" maxLength={500} {...text('tiktokLink')} />
                <Field label="Facebook" type="url" placeholder="https://" maxLength={500} {...text('facebookLink')} />
                <Field label="X" type="url" placeholder="https://" maxLength={500} {...text('twitterLink')} />
              </div>
            </Section>
          </div>
        </fieldset>
        <SaveBar changed={changed} saving={saving} problem={problem} onUndo={undo} />
      </form>

      <div className={styles.pair}>
        <Section title="Your team">
          <Team clubId={clubId} members={members} isOwner={isOwner} onChanged={reload} />
        </Section>
      </div>
    </main>
  );
}

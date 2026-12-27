"use client";

import React, { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMyClub } from '@/components/backstage/AccessContext';
import {
  Artist, EntryType, GIG_PROPERTIES, Gig, Member, ofGig, Special, useBackstageApi, useLoaded, useUploadedPicture,
} from '@/components/backstage/api';
import {
  Choice, ConfirmButton, Field, LongField, PictureButton, Problem, SaveBar, Section, Tick, usePickedPicture,
} from '@/components/backstage/fields';
import { ArtistLines, EntryLines, intoNight, SpecialLines } from '@/components/backstage/GigLines';
import {
  clockPart, datePart, endOfNight, isOnNow, isOver, longDay, priceLine, statusOf, today, toClock, toSeconds,
} from '@/components/backstage/night';
import { AGES, DOOR, DRESS_CODES, GENDER, GENRES, ROLE, STATUS } from '@/components/backstage/options';
import { Poster } from '@/components/backstage/Poster';
import { PosterStudio } from '@/components/poster/PosterStudio';
import styles from '@/components/backstage/backstage.module.css';
import { URL_BACKSTAGE_GIG_PAGE, URL_BACKSTAGE_PAGE } from '@/routes';

const NEW = 'new';

const toForm = (gig?: Gig) => {
  const date = datePart(gig?.startDateTime);
  const starts = clockPart(gig?.startDateTime) || '20:00';
  const ends = clockPart(gig?.endDateTime) || '02:00';
  const oneNight = !gig || endOfNight(date, starts, ends).slice(0, 16) === gig.endDateTime.slice(0, 16);

  return {
    name: gig?.name ?? '',
    description: gig?.description ?? '',
    date,
    starts,
    ends,
    /** Only for a gig that runs over several nights */
    lastDay: oneNight ? '' : datePart(gig.endDateTime),
    lastEntry: toClock(gig?.lastEntryTime),
    genre: gig?.genre ?? undefined,
    dressCode: gig?.dressCode ?? undefined,
    ageRestriction: gig?.ageRestriction ?? undefined,
    capacity: gig ? String(gig.capacity) : '',
    maleRatio: gig?.maleRatio ?? 50,
  };
};

type GigForm = ReturnType<typeof toForm>;

const endOf = ({ date, starts, ends, lastDay }: GigForm) => (lastDay ? `${lastDay}T${ends}:00` : endOfNight(date, starts, ends));

const toValues = (form: GigForm) => ({
  name: form.name.trim(),
  description: form.description.trim() || null,
  startDateTime: `${form.date}T${form.starts}:00`,
  endDateTime: endOf(form),
  lastEntryTime: toSeconds(form.lastEntry),
  genre: form.genre ?? null,
  dressCode: form.dressCode ?? null,
  ageRestriction: form.ageRestriction ?? null,
  capacity: Number(form.capacity),
  maleRatio: form.maleRatio,
  femaleRatio: 100 - form.maleRatio,
});

/** What the poster shows of the text that is being typed */
const posterValues = (form: GigForm) => ({
  name: form.name,
  startDateTime: `${form.date}T${form.starts}:00`,
  endDateTime: endOf(form),
  lastEntryTime: toSeconds(form.lastEntry) ?? undefined,
  genre: form.genre,
  dressCode: form.dressCode,
  ageRestriction: form.ageRestriction,
});

const whenOf = (form: GigForm) => (form.date ? `${longDay(`${form.date}T12:00:00`)}, ${form.starts}` : 'Pick a date');

interface Duty { id: string; person: { id: string } }
interface DoorLine { id: string; action: number; gender: number; entryTime: string; recordedBy?: { fullName: string } }

const Duties = ({ gig, staff, duties, onChanged }: { gig: Gig; staff: Member[]; duties: Duty[]; onChanged: () => Promise<void> }) => {
  const api = useBackstageApi();
  const [busy, setBusy] = useState<string>();
  const [problem, setProblem] = useState<string>();

  const toggle = async (person: string, duty?: Duty) => {
    setBusy(person);
    setProblem(undefined);
    try {
      if (duty) await api.remove('StaffAssignment', duty.id);
      else await api.save('StaffAssignment', { event: { id: gig.id }, person: { id: person } });
      await onChanged();
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(undefined);
    }
  };

  return (
    <>
      <div className={styles.choice}>
        {staff.map(({ person }) => {
          const duty = duties.find((d) => d.person.id === person.id);
          return (
            <button key={person.id} type="button" aria-pressed={Boolean(duty)} disabled={busy === person.id} onClick={() => toggle(person.id, duty)}>
              {person.fullName}
            </button>
          );
        })}
      </div>
      <Problem>{problem}</Problem>
    </>
  );
};

export default function GigPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const api = useBackstageApi();
  const { clubId, isOwner } = useMyClub();
  const isNew = id === NEW;

  const load = useCallback(async () => {
    if (isNew) return {};
    const part = ofGig(id);
    const [gig, artists, prices, specials, duties, door, members] = await Promise.all([
      api.get<Gig>('Event', id, GIG_PROPERTIES),
      api.getAll<Artist>('Artist', 'id name setTime isHeadliner link photo photoX photoY photoZoom', part),
      api.getAll<EntryType>('EntryType', 'id name price availableQuantity fromTime untilTime description', part),
      api.getAll<Special>('Discount', 'id discountType discountValue valueType validFrom validUntil description', part),
      api.getAll<Duty>('StaffAssignment', 'id person { id }', part),
      api.getAll<DoorLine>('DoorEntry', 'id action gender entryTime recordedBy { fullName }', part, 'entryTime desc'),
      api.getAll<Member>('ClubMember', 'id role person { id fullName }'),
    ]);
    artists.sort((a, b) => Number(b.isHeadliner) - Number(a.isHeadliner) || intoNight(gig, a.setTime) - intoNight(gig, b.setTime));
    prices.sort((a, b) => a.price - b.price);
    specials.sort((a, b) => (a.validFrom ?? '').localeCompare(b.validFrom ?? ''));
    const isPublic = gig.status === STATUS.published && !isOver(gig);
    // A number that is missing must not stop the page
    const going = isPublic ? await api.countGoing(id).catch(() => undefined) : undefined;
    return { gig, going, artists, prices, specials, duties, door, staff: members.filter((m) => m.role === ROLE.staff) };
  }, [api, id, isNew]);
  const { data, error, reload } = useLoaded(load);

  const gig = data?.gig;
  const [form, setForm] = useState<GigForm>();
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [statusProblem, setStatusProblem] = useState<string>();
  const picked = usePickedPicture();
  const [pictureVersion, setPictureVersion] = useState(0);
  const uploaded = useUploadedPicture(gig?.image, pictureVersion);
  const saved = useRef('');

  // Adding an artist loads the gig again: keep what is being typed in the rest of the page.
  useEffect(() => {
    if (!data) return;
    const next = toForm(data.gig);
    setForm((current) => (current && JSON.stringify(current) !== saved.current ? current : next));
    saved.current = JSON.stringify(next);
  }, [data]);

  if (error && !data)
    return (
      <main className={styles.waiting}>
        <h1>This gig did not open</h1>
        <p>{error}</p>
        <Link href={URL_BACKSTAGE_PAGE} className={styles.primary}>All your gigs</Link>
      </main>
    );
  if (!data || !form) return <main className={styles.main} aria-busy="true" />;

  const change = (part: Partial<GigForm>) => setForm({ ...form, ...part });
  const changed = JSON.stringify(form) !== saved.current || Boolean(picked.file);
  const final = gig ? gig.status === STATUS.cancelled || gig.status === STATUS.completed : false;
  const over = gig ? isOver(gig) : false;
  const live = gig ? isOnNow(gig) : false;
  const ready = Boolean(form.date && form.starts && form.ends);
  const missing = [
    !data.artists?.length && 'the artists',
    !data.prices?.length && 'the prices',
    !gig?.image && !gig?.imageUrl && !picked.url && 'a picture',
  ].filter(Boolean);

  const undo = () => {
    setForm(toForm(gig));
    picked.pick(undefined);
    setProblem(undefined);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (form.lastDay && form.lastDay < form.date) {
      setProblem('The last day is before the first day.');
      return;
    }
    setSaving(true);
    setProblem(undefined);
    try {
      const { id: savedId } = await api.save('Event', { id: gig?.id, ...toValues(form), ...(!gig && { club: { id: clubId } }) });
      saved.current = JSON.stringify(form);
      if (!gig) {
        // The gig exists from here on, so a picture that fails must not lead to saving a second gig.
        if (picked.file) await api.uploadPicture('Event', savedId, 'Image', picked.file).catch(() => undefined);
        router.replace(`${URL_BACKSTAGE_GIG_PAGE}/${savedId}`);
        return;
      }
      if (picked.file) {
        await api.uploadPicture('Event', savedId, 'Image', picked.file);
        setPictureVersion((version) => version + 1);
      }
      picked.pick(undefined);
      await reload();
      setSaving(false);
    } catch (failure) {
      setProblem((failure as Error).message);
      setSaving(false);
    }
  };

  const setPicture = async (file: File) => {
    await api.uploadPicture('Event', id, 'Image', file);
    setPictureVersion((version) => version + 1);
    picked.pick(undefined);
    await reload();
  };

  const move = async (work: () => Promise<unknown>, leave?: boolean) => {
    setStatusProblem(undefined);
    try {
      await work();
      if (leave) router.replace(URL_BACKSTAGE_PAGE);
      else await reload();
    } catch (failure) {
      setStatusProblem((failure as Error).message);
    }
  };

  const status = (action: 'Publish' | 'Cancel' | 'Complete') => () => move(() => api.call(`EventStatus/${action}`, { id }));

  return (
    <main className={`${styles.main} ${styles.gig}`}>
      <aside className={styles.side}>
        <Poster
          seed={gig?.id ?? NEW}
          name={form.name}
          picture={picked.url ?? uploaded ?? gig?.imageUrl}
          when={whenOf(form)}
          price={priceLine(data.prices ?? [])}
        />
        {!final && (
          <div className={styles.actions}>
            <PictureButton onPick={picked.pick}>{gig?.image || picked.url ? 'Change picture' : 'Add your own picture'}</PictureButton>
            {gig?.status === STATUS.published && !over && (
              <a href={`/gigs/${gig.id}`} target="_blank" rel="noreferrer" className={styles.plain}>See it as a customer</a>
            )}
          </div>
        )}

        {gig && (
          <div className={styles.standing}>
            <h2 className={live ? styles.live : undefined}>{statusOf(gig)}</h2>
            {gig.status === STATUS.draft && !over && (
              <>
                <p>{missing.length > 0
                  ? `Only you can see this. Customers will miss ${new Intl.ListFormat('en', { type: 'conjunction' }).format(missing as string[])}.`
                  : 'Only you can see this. It is ready for customers.'}</p>
                <button type="button" className={styles.primary} disabled={changed} onClick={status('Publish')}>Publish</button>
                {changed && <p className={styles.soft}>Save your changes first.</p>}
              </>
            )}
            {gig.status === STATUS.published && !over && (
              <>
                <p>{live ? `${gig.liveMaleCount + gig.liveFemaleCount} of ${gig.capacity} inside.` : 'Customers can find this gig.'}</p>
                {data.going != null && data.going > 0 && <p>{data.going === 1 ? '1 person says they are' : `${data.going} people say they are`} going.</p>}
                <Link href={`/door?eventId=${gig.id}`} className={live ? styles.primary : styles.quiet}>Check guests in</Link>
              </>
            )}
            {isOwner && gig.status === STATUS.published && new Date(gig.startDateTime) <= new Date() && (
              <ConfirmButton question="Is the night over? You cannot open this gig again." yes="Yes, finish it" no="Not yet" onYes={status('Complete')}>
                Finish this gig
              </ConfirmButton>
            )}
            {isOwner && gig.status === STATUS.published && !over && (
              <ConfirmButton question="Cancel this gig? Customers will no longer find it, and you cannot bring it back." yes="Yes, cancel the gig" no="Keep the gig" onYes={status('Cancel')}>
                Cancel this gig
              </ConfirmButton>
            )}
            {isOwner && gig.status === STATUS.draft && (
              <ConfirmButton question="Throw this draft away?" yes="Yes, throw it away" no="Keep it" onYes={() => move(() => api.remove('Event', id), true)}>
                Throw this draft away
              </ConfirmButton>
            )}
            <Problem>{statusProblem}</Problem>
          </div>
        )}
      </aside>

      <div className={styles.work}>
        <form onSubmit={save}>
          <fieldset disabled={final} className={styles.bare}>
            <label className={styles.title}>
              <span className={styles.hidden}>Name of the gig</span>
              <textarea
                rows={1}
                required
                maxLength={255}
                placeholder="Name your night"
                value={form.name}
                onChange={(e) => change({ name: e.target.value.replace(/\n/g, ' ') })}
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
              />
            </label>

            <Section title="The night">
              <div className={styles.fields}>
                <Field label="Date" type="date" required min={isNew ? today() : undefined} value={form.date} onChange={(date) => change({ date })} />
                <Field label="Starts" type="time" required value={form.starts} onChange={(starts) => change({ starts })} />
                <Field label="Ends" type="time" required value={form.ends} onChange={(ends) => change({ ends })} hint={ready && `On ${longDay(endOf(form))}`} />
                <Field label="Last entry" type="time" value={form.lastEntry} onChange={(lastEntry) => change({ lastEntry })} hint="Empty: until the end" />
                <Tick
                  label="Runs over several nights"
                  checked={Boolean(form.lastDay)}
                  onChange={(several) => change({ lastDay: several ? datePart(endOf(form)) || today() : '' })}
                />
                {form.lastDay && <Field label="Last day" type="date" required min={form.date} value={form.lastDay} onChange={(lastDay) => change({ lastDay })} />}
              </div>
            </Section>

            <Section title="The feel">
              <div className={styles.fields}>
                <Choice label="Music" options={GENRES} value={form.genre} onChange={(genre) => change({ genre })} />
                <Choice label="Dress code" options={DRESS_CODES} value={form.dressCode} onChange={(dressCode) => change({ dressCode })} />
                <Choice label="Age" options={AGES} value={form.ageRestriction} onChange={(ageRestriction) => change({ ageRestriction })} />
                <LongField label="Tell people why they should come" maxLength={2000} value={form.description} onChange={(description) => change({ description })} />
              </div>
            </Section>

            <Section title="The crowd">
              <div className={styles.fields}>
                <Field label="How many people fit" type="number" min={1} step={1} inputMode="numeric" required value={form.capacity} onChange={(capacity) => change({ capacity })} />
                <label className={`${styles.field} ${styles.mix}`}>
                  <span>The mix you plan</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={form.maleRatio}
                    aria-valuetext={`${form.maleRatio}% men, ${100 - form.maleRatio}% women`}
                    style={{ '--men': `${form.maleRatio}%` } as React.CSSProperties}
                    onChange={(e) => change({ maleRatio: Number(e.target.value) })}
                  />
                  <small><span>{form.maleRatio}% men</span><span>{100 - form.maleRatio}% women</span></small>
                </label>
              </div>
            </Section>
          </fieldset>
          <SaveBar
            changed={changed && !final}
            saving={saving}
            problem={problem}
            saveLabel={isNew ? 'Save as a draft' : undefined}
            onUndo={undo}
          />
        </form>

        {!gig && <p className={styles.soft}>Save the gig first. Then you add the artists, prices and specials here.</p>}
        {gig && data.artists && data.prices && data.specials && (
          <fieldset disabled={final} className={styles.bare}>
            <Section title="Artists"><ArtistLines gig={gig} items={data.artists} onChanged={reload} /></Section>
            <Section title="Getting in"><EntryLines gig={gig} items={data.prices} onChanged={reload} /></Section>
            <Section title="Specials"><SpecialLines gig={gig} items={data.specials} onChanged={reload} /></Section>
            {isOwner && data.staff && data.duties && (
              <Section title="Working this night" note={data.staff.length > 0 ? 'Tap a name to put them on or take them off.' : 'Add your team on the club page first.'}>
                {data.staff.length > 0 && <Duties gig={gig} staff={data.staff} duties={data.duties} onChanged={reload} />}
              </Section>
            )}
          </fieldset>
        )}
        {gig && data.artists && data.prices && (
          <Section title="Poster" note="It makes itself from what you filled in here. Give the artists a photo and send it to everybody.">
            <PosterStudio
              gig={ready ? { ...gig, ...posterValues(form) } : gig}
              clubId={clubId}
              artists={data.artists}
              prices={data.prices}
              pictureId={gig.image}
              locked={final}
              onChanged={reload}
              onPicture={setPicture}
            />
          </Section>
        )}
        {gig && data.door && data.door.length > 0 && (
          <Section title="At the door" note={`${data.door.filter((d) => d.action === DOOR.checkIn).length} came in, ${data.door.filter((d) => d.action === DOOR.checkOut).length} went out.`}>
            <ul className={styles.lines}>
              {data.door.slice(0, 10).map(({ id: line, action, gender, entryTime, recordedBy }) => (
                <li key={line} className={styles.member}>
                  <span>
                    {gender === GENDER.male ? 'A man' : 'A woman'} {action === DOOR.checkIn ? 'came in' : 'went out'}
                    {recordedBy && <small>Counted by {recordedBy.fullName}</small>}
                  </span>
                  <span className={styles.lineRight}>{clockPart(entryTime)}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </main>
  );
}

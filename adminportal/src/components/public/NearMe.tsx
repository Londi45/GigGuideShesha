import React, { useCallback, useState } from 'react';
import styles from './public.module.css';

const DISTANCES = [5, 10, 25, 50, 100];

export interface Position {
  latitude: number;
  longitude: number;
}

const locationProblem = (error: GeolocationPositionError) =>
  error.code === error.PERMISSION_DENIED
    ? 'Your browser is not sharing your location. Allow it in the browser settings, or search by town.'
    : 'We could not work out where you are. Try again, or search by town.';

/** The customer's location, asked for only when they press the button. */
export const useNearMe = () => {
  const [position, setPosition] = useState<Position>();
  const [radiusKm, setRadiusKm] = useState(25);
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState<string>();

  const locate = useCallback((onFound?: () => void) => {
    setProblem(undefined);
    if (!navigator.geolocation) {
      setProblem('This browser cannot share a location. Search by town instead.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
        onFound?.();
      },
      (error) => {
        setLocating(false);
        setProblem(locationProblem(error));
      },
      { timeout: 15000, maximumAge: 5 * 60 * 1000 }
    );
  }, []);

  const clear = useCallback(() => setPosition(undefined), []);

  return { position, radiusKm, setRadiusKm, locating, problem, locate, clear };
};

export const DistanceSelect = ({ value, onChange }: { value: number; onChange: (km: number) => void }) => (
  <label>
    <span>Within</span>
    <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {DISTANCES.map((km) => <option key={km} value={km}>{km} km</option>)}
    </select>
  </label>
);

export const LocationPromise = () => (
  <p className={styles.muted}>We use your location only for this search. We do not save it.</p>
);

import { useState, useEffect } from 'react';
import { measurementsService } from '../services';
import { Measurement, CreateMeasurementRequest } from '../types';

export const useMeasurements = () => {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMeasurements = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await measurementsService.getAll();
      setMeasurements(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeasurements();
  }, []);

  return { measurements, loading, error, refetch: fetchMeasurements };
};

export const useMeasurement = (id: number) => {
  const [measurement, setMeasurement] = useState<Measurement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMeasurement = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await measurementsService.getById(id);
        setMeasurement(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMeasurement();
  }, [id]);

  return { measurement, loading, error };
};

export const useMeasurementMutations = () => {
  const [loading, setLoading] = useState(false);

  const createMeasurement = async (data: CreateMeasurementRequest) => {
    setLoading(true);
    try {
      return await measurementsService.create(data);
    } finally {
      setLoading(false);
    }
  };

  const deleteMeasurement = async (id: number) => {
    setLoading(true);
    try {
      await measurementsService.delete(id);
    } finally {
      setLoading(false);
    }
  };

  return { createMeasurement, deleteMeasurement, loading };
};

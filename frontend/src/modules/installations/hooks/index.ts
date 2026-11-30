import { useState, useEffect } from 'react';
import { installationsService } from '../services';
import { Installation, CreateInstallationRequest, UpdateInstallationRequest } from '../types';

export const useInstallations = () => {
  const [installations, setInstallations] = useState<Installation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInstallations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await installationsService.getAll();
      setInstallations(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstallations();
  }, []);

  return { installations, loading, error, refetch: fetchInstallations };
};

export const useInstallation = (id: number) => {
  const [installation, setInstallation] = useState<Installation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInstallation = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await installationsService.getById(id);
        setInstallation(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInstallation();
  }, [id]);

  return { installation, loading, error };
};

export const useInstallationMutations = () => {
  const [loading, setLoading] = useState(false);

  const createInstallation = async (data: CreateInstallationRequest) => {
    setLoading(true);
    try {
      return await installationsService.create(data);
    } finally {
      setLoading(false);
    }
  };

  const updateInstallation = async (id: number, data: UpdateInstallationRequest) => {
    setLoading(true);
    try {
      return await installationsService.update(id, data);
    } finally {
      setLoading(false);
    }
  };

  const deleteInstallation = async (id: number) => {
    setLoading(true);
    try {
      await installationsService.delete(id);
    } finally {
      setLoading(false);
    }
  };

  return { createInstallation, updateInstallation, deleteInstallation, loading };
};

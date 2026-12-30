import { Asset } from 'expo-asset';
import { useEffect, useState } from 'react';
import { loadTensorflowModel, type TfliteModel } from 'react-native-fast-tflite';

export type BundledModel = { model: TfliteModel | null; error: string | null };

/**
 * Loads a model that ships inside the app.
 *
 * The library's own `require` loading fails in Android release builds: it needs a web or file
 * address, but gets a bare resource name. Copying the asset to a file first works everywhere.
 */
export function useBundledModel(asset: number): BundledModel {
  const [state, setState] = useState<BundledModel>({ model: null, error: null });

  useEffect(() => {
    let current = true;
    const load = async () => {
      const { localUri } = await Asset.fromModule(asset).downloadAsync();
      if (!localUri) throw new Error('The model file could not be prepared');
      return loadTensorflowModel({ url: localUri }, []);
    };
    load().then(
      (model) => current && setState({ model, error: null }),
      (e: unknown) => current && setState({ model: null, error: String(e) }),
    );
    return () => {
      current = false;
    };
  }, [asset]);

  return state;
}

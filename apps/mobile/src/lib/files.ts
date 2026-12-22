import { File } from 'expo-file-system';

/** A picked or captured file on the phone (a photo, a PDF), by local URI. */
export interface LocalFile {
  uri: string;
  name: string;
  type: string;
}

/**
 * Appends a local file to a multipart form.
 *
 * Since SDK 57 the global `fetch` is Expo's (`expo/fetch`), which no longer accepts React Native's
 * `{ uri, name, type }` parts: it throws "Unsupported FormDataPart implementation" and the upload
 * never leaves the phone. It accepts any part with `bytes()`, and takes the part's filename and
 * Content-Type from `name` and `type`: so the bytes come from expo-file-system's `File`, and our own
 * name and type are kept (a `File`'s name is the cache file's, e.g. a random id for a picked PDF).
 */
export function appendFile(form: FormData, field: string, file: LocalFile): void {
  const part = {
    name: file.name,
    type: file.type,
    bytes: () => new File(file.uri).bytes(),
  };
  form.append(field, part as unknown as Blob);
}

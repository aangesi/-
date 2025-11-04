export default function FileUpload({onFile}) {
  return (
    <input type="file" onChange={e => onFile(e.target.files?.[0] ?? null)} />
  );
}

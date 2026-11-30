"use client";

import { useState } from "react";
import "../admin.css";

const mime = (name: string) => ({ jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" })[name.split(".").at(-1) ?? ""];

export default function ImportArchive() {
  const [snapshot, setSnapshot] = useState<File>();
  const [images, setImages] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [done, setDone] = useState(false);
  const save = async () => {
    if (busy || (!snapshot && !images.length)) return;
    setBusy(true); setDone(false);
    try {
      for (const [index, image] of images.entries()) {
        setStatus(`이미지 복사 중 · ${index + 1} / ${images.length}`);
        const result = await fetch(`/api/import-archive?key=${encodeURIComponent(image.name)}`, { method: "PUT", headers: { "Content-Type": mime(image.name) ?? image.type }, body: image });
        if (!result.ok) throw Error("이미지 복사에 실패했습니다. 원본 파일 이름과 형식을 확인해 주세요.");
      }
      if (snapshot) {
        setStatus("작품과 사이트 설정을 복사하는 중입니다…");
        const result = await fetch("/api/import-archive", { method: "POST", headers: { "Content-Type": "application/json" }, body: snapshot });
        if (!result.ok && result.status !== 409) throw Error("기록 복사에 실패했습니다. 이 사본용 복제 자료를 선택해 주세요.");
      }
      setStatus("선택한 복제 자료를 저장했습니다."); setDone(true);
    } catch (error) { setStatus(error instanceof Error ? error.message : "복제를 완료하지 못했습니다."); }
    finally { setBusy(false); }
  };
  return <main className="admin-main" style={{maxWidth:720,margin:"0 auto"}}>
    <div className="admin-title-row"><div><span className="admin-overline">WORKS MAP / SETUP</span><h1>원본 자료 가져오기</h1></div></div>
    <div className="admin-editor settings-editor">
      <p className="admin-help">복제 자료를 이 사이트의 저장소에 복사합니다. 작품과 설정을 가져온 후 관리자 화면에서 수정할 수 있습니다.</p>
      <label className="admin-field"><span>작품 및 설정 파일</span><input type="file" accept=".json,application/json" disabled={busy} onChange={(e) => setSnapshot(e.currentTarget.files?.[0])} /></label>
      <label className="admin-field"><span>원본 이미지 파일</span><input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy} onChange={(e) => setImages(Array.from(e.currentTarget.files ?? []))} /></label>
      <div className="admin-actions"><a href="/">랜딩 보기 ↗</a><button type="button" className="primary-button" disabled={busy || (!snapshot && !images.length)} onClick={() => void save()}>{busy ? "복사 중…" : "복사 시작"}</button></div>
      {status && <p role="status">{status}</p>}
      {done && <p><a href="/admin">관리자 페이지 열기 ↗</a></p>}
    </div>
  </main>;
}

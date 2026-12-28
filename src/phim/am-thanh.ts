// Tiếng trống của phim, tổng hợp bằng WebAudio: trống cái thưa khi hành quân,
// dồn khi giao chiến. Không dùng tệp âm thanh nên không có vấn đề bản quyền.
export const khoangNhip = (gap: number): number => 0.62 - gap * 0.36;

export function goTrong(ac: BaseAudioContext, ra: AudioNode, t: number, nhip: number, gap: number): void {
  const manh = nhip % 4 === 0;
  const tan = manh ? 78 : 118;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.frequency.setValueAtTime(tan * 1.7, t);
  o.frequency.exponentialRampToValueAtTime(tan, t + 0.07);
  g.gain.setValueAtTime(manh ? 0.9 : 0.35 + gap * 0.25, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
  o.connect(g).connect(ra);
  o.start(t);
  o.stop(t + 0.45);
}

export class TrongTran {
  private ac: AudioContext | null = null;
  private ra: GainNode | null = null;
  private henSau = 0;
  private nhip = 0;

  bat(): void {
    this.ac ??= new AudioContext();
    if (!this.ra) {
      this.ra = this.ac.createGain();
      this.ra.gain.value = 0.5;
      this.ra.connect(this.ac.destination);
    }
    void this.ac.resume();
    this.henSau = this.ac.currentTime + 0.05;
  }

  tat(): void {
    void this.ac?.suspend();
  }

  huy(): void {
    void this.ac?.close();
    this.ac = this.ra = null;
  }

  /** Nối tiếng trống vào luồng ghi hình. */
  luong(): MediaStreamTrack | null {
    if (!this.ac || !this.ra) return null;
    const d = this.ac.createMediaStreamDestination();
    this.ra.connect(d);
    return d.stream.getAudioTracks()[0] ?? null;
  }

  /** Gọi mỗi khung hình khi phim đang chạy; `gap` 0–1 là độ dồn. */
  chay(gap: number): void {
    const { ac } = this;
    if (!ac || ac.state !== "running") return;
    if (this.henSau < ac.currentTime - 0.5) this.henSau = ac.currentTime + 0.02;
    while (this.henSau < ac.currentTime + 0.15) {
      if (this.ra) goTrong(ac, this.ra, this.henSau, this.nhip++, gap);
      this.henSau += khoangNhip(gap);
    }
  }
}

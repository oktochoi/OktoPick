import type { Metadata } from "next";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = {
  title: "About",
  description: "OKTO PICK 소개",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[760px] px-6 py-14">
      <Eyebrow>About</Eyebrow>
      <h1 className="mt-3 font-serif text-2xl font-bold text-foreground">OKTO PICK</h1>
      <div className="mt-8 space-y-5 text-base leading-relaxed text-muted">
        <p>
          OKTO PICK(옥토픽)은 &ldquo;옥토가 고른 것&rdquo;이라는 뜻입니다. OKTO와 TOPIC을
          합쳐 만든 이름이기도 합니다.
        </p>
        <p>
          하나의 분야만 다루는 전문 블로그가 아닙니다. 인터넷을 탐색하다 실제로 마주친
          질문들에 답을 정리하고, 시간이 지나며 반응이 있는 주제부터 Topic Tree 안에서
          더 깊어지는 방식으로 운영합니다.
        </p>
        <p>
          모든 글은 하나의 명확한 질문에 답하는 것을 목표로 합니다. 정답을 단정하기보다,
          지금 시점에서 확인 가능한 근거를 바탕으로 답을 정리합니다.
        </p>
      </div>
    </div>
  );
}

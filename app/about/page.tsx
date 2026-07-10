import type { Metadata } from "next";
import { Eyebrow } from "@/components/ui/Eyebrow";

export const metadata: Metadata = {
  title: "About",
  description: "옥토픽 소개",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[760px] px-6 py-14">
      <Eyebrow>About</Eyebrow>
      <h1 className="mt-3 font-serif text-2xl font-bold text-foreground">옥토픽</h1>
      <div className="mt-8 space-y-5 text-base leading-relaxed text-muted">
        <p>
          옥토픽은 AI 콘텐츠 실험실입니다. 하나의 분야에 묶이지 않고, 여러 주제의
          질문과 답을 발행·관찰하면서 반응이 있는 주제부터 더 깊게 파고듭니다.
        </p>
        <p>
          글은 AI 파이프라인이 조사하고 작성합니다. 사람이 고른 선별 목록이 아니라,
          탐색과 실험 과정에서 나온 결과를 기록하는 아카이브에 가깝습니다.
        </p>
        <p>
          모든 글은 하나의 명확한 질문에 답하는 것을 목표로 합니다. 정답을 단정하기보다,
          지금 시점에서 확인 가능한 근거를 바탕으로 답을 정리합니다.
        </p>
      </div>
    </div>
  );
}

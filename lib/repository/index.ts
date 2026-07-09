import { mockRepository } from "./mock";
import { supabaseRepository } from "./supabase";

/**
 * 페이지/컴포넌트는 이 export 하나만 참조한다.
 * SUPABASE_URL이 설정되어 있으면 실제 DB에서 approved Article을 읽고,
 * 없으면 mock 데이터를 쓴다 — DB 없이도 로컬에서 빌드/개발할 수 있게 하기 위함이다.
 */
export const repository = process.env.SUPABASE_URL ? supabaseRepository : mockRepository;

export type { ContentRepository } from "./types";

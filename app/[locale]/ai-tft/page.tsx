import AiReading from "@/components/AiReading";
import { Link } from "@/i18n/navigation";
import { alternates } from "@/lib/seo";
import { getGuides, getAugments, getItems, getChampions, getTraits } from "@/lib/getData";
import type { Guide } from "@/lib/types";
import { buildGame } from "@/lib/boardAnalysis";
import catBoost from "@/data/coach-catboost.json";
import { buildModel, readCatBoost } from "@/lib/compRecommender";
import CompCoach from "./CompCoach";
import CopyPrompt from "./CopyPrompt";

export const runtime = "edge";

type Props = { params: Promise<{ locale: string }> };

const articles = {
  vi: {
    heading: "AI gợi ý đội hình TFT",
    description: "Chọn tướng, lõi, tạo tác và trang bị đang có. So sánh điểm phù hợp, xem tướng cầm đồ và cách hoàn thiện đội hình ĐTCL miễn phí.",
    title: "AI chơi TFT: cách hỏi AI Coach để chọn đội hình và xếp bài",
    summary: "Bạn vừa nhận một tạo tác nhưng chưa có tướng cầm đồ. Nên đổi đội hình hay giữ bài? Dùng ví dụ ở vòng 3-2 để kiểm tra gợi ý của AI và xem lại quyết định sau trận.",
    intro: "Nếu bạn muốn dùng AI chơi Đấu Trường Chân Lý tốt hơn, hãy bắt đầu bằng một quyết định cụ thể trong trận vừa rồi. Một tấm ảnh đội hình cuối trận không cho biết lúc nào bạn phải tiêu vàng, ai đang tranh bài hay bạn còn bao nhiêu máu khi chọn lõi.",
    question: "Có Đại Bác Hải Tặc ở 3-2, có nên chuyển sang Qiyana?",
    scenario: "Ví dụ ở ĐTCL mùa 19, bạn đang cấp 6, còn 64 máu và 42 vàng. Bạn có bốn bản sao Qiyana, một tướng hàng trước hai sao và vừa lấy Đại Bác Hải Tặc. Hai người khác cũng đang giữ Qiyana. Nếu chỉ đưa tên tạo tác cho AI, bạn dễ nhận được một đội hình đẹp nhưng khó hoàn thiện.",
    steps: [
      "Tìm “Đại Bác Hải Tặc” trên Tier List. Thử thêm “Qiyana + Đại Bác Hải Tặc” để thu hẹp kết quả. Xem tên tướng sau dấu mũi tên để biết ai được gợi ý cầm đồ.",
      "Mở hướng dẫn và phân biệt bộ đồ chính với mục “Tạo tác nếu có”. Nếu món đồ chỉ xuất hiện ở phương án thay thế, bạn vẫn có thể chơi đội hình đó khi không có nó.",
      "So sánh hai hướng. Nếu vẫn thắng hoặc chỉ thua sát nút, giữ vàng và xem đối thủ có bán Qiyana không. Nếu mất nhiều máu liên tục, ưu tiên nâng cấp hàng trước và thử một chủ lực khác có thể cầm món đồ ngay.",
    ],
    positioning: "Cách nhờ AI xếp bài TFT khi chủ lực bị hạ quá sớm",
    board: "Dựng lại bàn cờ trước giao tranh trong Team Builder. Ghi vị trí chủ lực đối phương, tướng đầu tiên bị hạ và thời điểm chủ lực của bạn tung chiêu. Nếu chủ lực chết trước lần tung chiêu đầu, hãy so sánh đổi cánh với đưa một tướng phụ ra chắn. Nếu cả hàng trước đã tan trước đó, vấn đề có thể nằm ở sức chống chịu.",
    promptTitle: "Mẫu câu hỏi cho AI Coach TFT",
    prompt: `Phân tích quyết định ở vòng [vòng] của TFT mùa [mùa], bản [phiên bản]. Tôi có [máu], [vàng], cấp [cấp]. Bàn cờ và hàng chờ: [tướng, số sao, vị trí]. Trang bị, tạo tác và lõi: [danh sách]. Đối thủ đang tranh: [tướng và số bản sao đã thấy].
So sánh giữ bài với xoay bài. Mỗi hướng cần nêu tướng cầm đồ, hai thay đổi vị trí, điều kiện để tiêu vàng và dấu hiệu nên bỏ phương án. Chỉ dùng dữ liệu tôi gửi. Nếu thiếu thông tin, hãy hỏi lại trước khi kết luận.`,
    review: "Phần mềm phân tích trận đấu TFT cần dữ liệu gì?",
    analysis: "Ghi lại ba mốc 2-1, 3-2 và 4-2. Ở mỗi mốc, lưu ảnh bàn cờ, máu, vàng, lõi và quyết định bạn đã chọn. Khi xem lại, chỉ đưa cho AI dữ liệu đến đúng mốc đó. Sau khi có gợi ý, mới đối chiếu hai giao tranh tiếp theo. Cách này giúp bạn phát hiện lời khuyên chỉ đúng khi đã biết kết quả.",
    faq: [
      ["AI gợi ý đội hình TFT có biết bản cập nhật mới nhất không?", "Tùy nguồn dữ liệu của công cụ. Hãy kiểm tra số mùa, phiên bản và tên lõi trong gợi ý. Nếu công cụ đề xuất một tướng không có ở mùa hiện tại, hãy cung cấp lại danh sách tướng và trang bị trước khi hỏi tiếp."],
      ["Tìm “AlphaJCC TFT” hay “tool AI TFT” thì nên kiểm tra gì?", "Xác minh trang phát hành, quyền truy cập và phiên bản được hỗ trợ. Nếu mục tiêu là học cách ra quyết định, hãy ưu tiên công cụ giải thích được phương án sau trận. Không cung cấp mật khẩu Riot. Kiểm tra quy định của Riot trước khi dùng phần mềm tương tác với trận đấu."],
      ["TFT Guide có AI tự chơi không?", "Không. Công cụ chỉ gợi ý và giải thích đội hình từ dữ liệu hướng dẫn có sẵn. Bạn có thể dùng Team Builder để tự thử vị trí và sao chép mẫu câu hỏi trên sang công cụ AI bạn chọn."],
    ],
  },
  en: {
    heading: "TFT AI Comp Recommender",
    description: "Select your units, augments, artifacts and items. Compare fit scores, find item holders and plan your next move with this free TFT comp finder.",
    title: "TFT AI coach guide: how to review comps and positioning",
    summary: "You found an artifact but have no obvious holder. Should you pivot? Use this Stage 3-2 example to test an AI comp suggestion and review your decision after the game.",
    intro: "Start with a decision from a game you just played. A screenshot of your final board leaves out how much gold you had when you rolled, who contested your carry and how much health you had when you picked an augment.",
    question: "Should you pivot to Qiyana for Gold Collector at 3-2?",
    scenario: "Imagine a Set 19 game at level 6 with 64 HP, 42 gold, four copies of Qiyana and a two-star frontliner. You just picked up Gold Collector. Two opponents are holding Qiyana. Asking for the best Gold Collector comp alone can give you a board you cannot afford to complete.",
    steps: [
      "Search the tier list for “Gold Collector”, then try “Qiyana + Gold Collector”. The arrow in a matching item label points to the suggested holder.",
      "Open the comp guide. Check whether the item appears on the final board or in the optional artifact section. An alternative item is not a prerequisite for playing the comp.",
      "Compare two lines. If fights are close, save gold and check whether opponents sell their copies. If you are taking heavy losses, upgrade your frontline and consider another carry who can use the item immediately.",
    ],
    positioning: "How to ask an AI coach about TFT positioning",
    board: "Rebuild your board in Team Builder. Record the enemy carry’s position, the first unit to die and when your carry cast. If the carry died before casting, compare swapping sides with screening it using a spare unit. If the frontline fell first, check durability before moving your carry.",
    promptTitle: "A reusable TFT match review prompt",
    prompt: `Review my decision at [stage] in TFT Set [set], patch [patch]. I had [HP], [gold], level [level]. Board and bench: [units, stars, positions]. Items, artifacts and augments: [list]. Contested units: [copies seen].
Compare staying on this line with pivoting. For each option give an item holder, two positioning changes, a reason to spend gold and a condition for abandoning the plan. Use only the data I supplied. Ask for missing details before deciding.`,
    review: "What does TFT match analysis software need?",
    analysis: "Save snapshots at 2-1, 3-2 and 4-2 with your board, HP, gold, augments and decision. Give the coach only the information you had at each stage. After it responds, compare the advice with the next two fights. This helps spot suggestions that rely on hindsight.",
    faq: [
      ["Does a TFT AI coach know the current patch?", "Check the source, set, patch and augment names. If a suggested champion is out of rotation, provide the current roster and item list before asking again."],
      ["What should I check when looking for AlphaJCC TFT or another AI tool?", "Verify the publisher, permissions and supported patch. For practice, look for explanations of post-game decisions. Never share your Riot password. Check Riot’s rules before using software that interacts with a live match."],
      ["Does TFT Guide play automatically?", "No. The recommender compares your picks with existing guides and explains the results. Use Team Builder to try positions yourself and copy the prompt into your preferred AI tool."],
    ],
  },
};

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const article = articles[locale === "vi" ? "vi" : "en"];
  return {
    title: locale === "vi" ? "AI gợi ý đội hình TFT theo tướng, lõi và trang bị | TFT Guide" : "TFT AI Comp Recommender by Units, Augments & Items | TFT Guide",
    description: article.description,
    alternates: alternates(locale, "/ai-tft"),
  };
}

export default async function AiGuide({ params }: Props) {
  const { locale } = await params;
  const vi = locale === "vi";
  const article = articles[vi ? "vi" : "en"];
  const other = vi ? "en" : "vi";
  const [{ guides }, champions, items, augments, otherChampions, otherItems, otherAugments, traits, otherTraits] = await Promise.all([
    getGuides(locale), getChampions(locale), getItems(locale), getAugments(locale),
    getChampions(other), getItems(other), getAugments(other), getTraits(locale), getTraits(other),
  ]);
  const local = { champions: champions.data, items: items.data, augments: augments.data, traits: traits.data };
  const alternate = { champions: otherChampions.data, items: otherItems.data, augments: otherAugments.data, traits: otherTraits.data };
  const game = buildGame(local, vi ? alternate : local);
  const model = buildModel(guides, local, alternate, vi, game);
  model.catBoost = readCatBoost(catBoost, String(champions.set), champions.version);
  const example = guides.find((g: Guide) => g.slug === "renegade-qiyana-reroll");
  return (
    <>
      <div className="my-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-xs font-bold tracking-wide text-emerald-300">
            SET {champions.set} · Patch {champions.version} · {model.profiles.length} {vi ? "đội hình" : "comps"}
          </p>
          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">{article.heading}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">{article.description}</p>
        </div>
        <a href="#guide" className="text-sm font-bold text-indigo-300 hover:underline">{vi ? "Hướng dẫn AI Coach" : "AI coach guide"} ↓</a>
      </div>
      <CompCoach game={game} model={model} vi={vi} />
      <AiReading locale={locale} />
      <article id="guide" className="mx-auto mt-10 max-w-3xl scroll-mt-16 space-y-5 border-t border-white/10 py-8 leading-7 text-slate-300 [&_a]:font-bold [&_a]:text-indigo-300 hover:[&_a]:underline [&_h2]:mt-9 [&_h2]:text-2xl [&_h2]:leading-tight [&_h2]:text-white">
        <Link href="/">← Tier List</Link>
        <h2>{article.title}</h2>
        <p className="text-lg text-indigo-200">{article.summary}</p>
        <p>{article.intro}</p>
        <h2>{article.question}</h2>
        <p>{article.scenario}</p>
        <ol className="list-decimal space-y-3 pl-6 marker:font-bold marker:text-indigo-300">
          {article.steps.map(step => <li key={step}>{step}</li>)}
        </ol>
        <div className="flex flex-wrap gap-5">
          <Link href="/tierlist-items/ornns">{vi ? "Xếp hạng tạo tác" : "Artifact tier list"} →</Link>
          {example && <Link href={`/tierlist/${example.slug}`}>{vi ? example.title : example.metaTitle} →</Link>}
        </div>
        <h2>{article.positioning}</h2>
        <p>{article.board}</p>
        <Link href="/builder">{vi ? "Thử xếp đội hình" : "Open Team Builder"} →</Link>
        <h2>{article.promptTitle}</h2>
        <CopyPrompt prompt={article.prompt} vi={vi} />
        <h2>{article.review}</h2>
        <p>{article.analysis}</p>
        <h2>{vi ? "Câu hỏi thường gặp" : "Frequently asked questions"}</h2>
        {article.faq.map(([question, answer]) => (
          <section key={question}>
            <h3 className="mb-1 text-lg text-white">{question}</h3>
            <p>{answer}</p>
          </section>
        ))}
        <Link href="/patch-notes">{vi ? "Kiểm tra bản cập nhật" : "Check patch notes"} →</Link>
      </article>
    </>
  );
}

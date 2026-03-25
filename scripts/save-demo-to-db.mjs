/**
 * Save demo slides + audio meta to Supabase generated_content table.
 * Run: node scripts/save-demo-to-db.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

// Load env
const envContent = fs.readFileSync(path.join(ROOT, ".env.local"), "utf-8");
const env = {};
for (const line of envContent.split("\n")) {
  const m = line.match(/^([^=]+)=(.*)$/);
  if (m) env[m[1].trim()] = m[2].trim();
}

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const DEMO_PDF_ID = "demo";
const DEMO_USER_ID = "demo-system";

async function main() {
  const demoDir = path.join(ROOT, "public", "demo-audio");

  // 1. Load generated data
  const slidesContent = JSON.parse(fs.readFileSync(path.join(demoDir, "slides.json"), "utf-8"));
  const audioMeta = JSON.parse(fs.readFileSync(path.join(demoDir, "audio-meta.json"), "utf-8"));

  console.log("1. Uploading demo PDF to Supabase Storage...");
  const pdfBuf = fs.readFileSync(path.join(demoDir, "source.pdf"));
  const { error: pdfErr } = await supabase.storage
    .from("pdfs")
    .upload(`${DEMO_USER_ID}/${DEMO_PDF_ID}/source.pdf`, pdfBuf, {
      contentType: "application/pdf",
      upsert: true,
    });
  if (pdfErr) console.warn("  PDF upload:", pdfErr.message);
  else console.log("  PDF uploaded.");

  // 2. Upload audio WAVs to Supabase Storage
  console.log("2. Uploading audio files...");
  for (const seg of audioMeta.segments) {
    if (!seg.audio_url) continue;
    const fileName = path.basename(seg.audio_url);
    const wavBuf = fs.readFileSync(path.join(demoDir, fileName));
    const storagePath = `${DEMO_USER_ID}/${DEMO_PDF_ID}/slides/${fileName}`;

    const { error } = await supabase.storage
      .from("audio")
      .upload(storagePath, wavBuf, { contentType: "audio/wav", upsert: true });

    if (error) {
      console.warn(`  ${fileName}: ${error.message}`);
    } else {
      // Get public/signed URL
      const { data: urlData } = await supabase.storage
        .from("audio")
        .createSignedUrl(storagePath, 60 * 60 * 24 * 365); // 1 year
      if (urlData?.signedUrl) {
        seg.audio_url = urlData.signedUrl;
      }
      console.log(`  ${fileName} uploaded.`);
    }
  }

  // 3. Save slides content to generated_content
  console.log("3. Saving slides content to DB...");
  const { error: slidesErr } = await supabase.from("generated_content").upsert({
    pdf_id: DEMO_PDF_ID,
    user_id: DEMO_USER_ID,
    content_type: "slides_narration",
    chapter_index: 0,
    content: {
      slides_content: slidesContent,
      generated_at: new Date().toISOString(),
      model: "gemini-3-flash-preview",
    },
    kys_snapshot: {
      education_level: "college",
      learning_goal: "class_study",
      interests: ["technology", "economics"],
    },
    status: "completed",
  }, { onConflict: "pdf_id,content_type,chapter_index" });

  if (slidesErr) console.error("  Slides save error:", slidesErr.message);
  else console.log("  Slides content saved.");

  // 4. Save audio meta to generated_content
  console.log("4. Saving audio meta to DB...");
  const { error: audioErr } = await supabase.from("generated_content").upsert({
    pdf_id: DEMO_PDF_ID,
    user_id: DEMO_USER_ID,
    content_type: "slides_audio",
    chapter_index: 0,
    content: {
      audio_meta: audioMeta,
      voice: "Charon",
      generated_at: new Date().toISOString(),
    },
    status: "completed",
  }, { onConflict: "pdf_id,content_type,chapter_index" });

  if (audioErr) console.error("  Audio meta save error:", audioErr.message);
  else console.log("  Audio meta saved.");

  console.log("\nDone! Demo content is now in Supabase.");
}

main().catch(console.error);

import { useState, useEffect } from "react";
import { saveResult } from "./supabase.js";

// ─── Data ────────────────────────────────────────────────────────────────────

const QUESTIONS = [
  // Section 1: Emotional Triggers in News
  {
    id: "q1",
    section: "Your Emotional Triggers",
    sectionDesc: "How different types of news make you feel",
    text: "When you encounter a news story about a threat to your community (crime, disease, economic downturn), you most often feel:",
    options: [
      { label: "Fear / anxiety — I want to know more to protect myself", value: "fear_seek" },
      { label: "Anger — Someone is responsible and should be held accountable", value: "anger_share" },
      { label: "Overwhelmed — I often close the tab or scroll past", value: "overwhelm_avoid" },
      { label: "Concern but calm — I look for what I can actually do", value: "concern_act" },
    ],
  },
  {
    id: "q2",
    section: "Your Emotional Triggers",
    sectionDesc: "How different types of news make you feel",
    text: "A story about political opponents doing something you find deeply wrong tends to make you:",
    options: [
      { label: "Furious — I want to share it widely so others know", value: "anger_share" },
      { label: "Disgusted — I want to disengage entirely", value: "disgust_avoid" },
      { label: "Anxious — I worry about what it means for the future", value: "fear_seek" },
      { label: "Skeptical — I look for more context before reacting", value: "skeptic_seek" },
    ],
  },
  {
    id: "q3",
    section: "Your Emotional Triggers",
    sectionDesc: "How different types of news make you feel",
    text: "When you see a story about a large-scale tragedy (natural disaster, mass casualty event), your first impulse is:",
    options: [
      { label: "Sadness — I sit with it and sometimes discuss it with someone close", value: "sad_discuss" },
      { label: "Helplessness — I feel like nothing I do matters", value: "sad_avoid" },
      { label: "Urgency — I share it because people need to know", value: "fear_share" },
      { label: "Motivated — I look for ways to donate or help", value: "concern_act" },
    ],
  },
  {
    id: "q4",
    section: "Your Emotional Triggers",
    sectionDesc: "How different types of news make you feel",
    text: "Stories that make you feel awe or inspiration (scientific breakthroughs, acts of courage) typically cause you to:",
    options: [
      { label: "Share immediately — I love spreading good news", value: "awe_share" },
      { label: "Feel briefly uplifted, then return to the negative stuff", value: "awe_brief" },
      { label: "Dig deeper — I want to understand the full story", value: "awe_seek" },
      { label: "Feel skeptical — these stories often feel too good to be true", value: "skeptic_seek" },
    ],
  },
  // Section 2: News Consumption Habits
  {
    id: "q5",
    section: "Your News Habits",
    sectionDesc: "How you actually consume news day to day",
    text: "Describe your typical daily news scrolling:",
    options: [
      { label: "I scroll frequently throughout the day, often checking multiple times per hour", value: "heavy_scroll" },
      { label: "I check a few set times per day and then stop", value: "structured_scroll" },
      { label: "I avoid news most days and catch up when I feel ready", value: "avoidant_scroll" },
      { label: "I follow specific topics or events rather than scrolling broadly", value: "targeted_scroll" },
    ],
  },
  {
    id: "q6",
    section: "Your News Habits",
    sectionDesc: "How you actually consume news day to day",
    text: "When you share a news story, what's usually driving it?",
    options: [
      { label: "Outrage — I want others to be as angry as I am", value: "anger_share" },
      { label: "Concern — I think people I know need this information", value: "fear_share" },
      { label: "Awe or delight — it's remarkable and I want others to experience it", value: "awe_share" },
      { label: "I rarely share news — I'm not sure it changes anything", value: "share_avoid" },
    ],
  },
  {
    id: "q7",
    section: "Your News Habits",
    sectionDesc: "How you actually consume news day to day",
    text: "What kinds of news do you most reliably avoid or click away from?",
    options: [
      { label: "Violent or graphic content — it lingers in my mind too long", value: "disgust_avoid" },
      { label: "Politically charged content — it raises my blood pressure", value: "anger_avoid" },
      { label: "Sad or tragic stories — I feel too helpless", value: "sad_avoid" },
      { label: "I don't actively avoid specific types — I try to engage with all of it", value: "no_avoid" },
    ],
  },
  {
    id: "q8",
    section: "Your News Habits",
    sectionDesc: "How you actually consume news day to day",
    text: "After consuming a heavy dose of negative news, you typically:",
    options: [
      { label: "Feel worse and keep scrolling anyway — it's hard to stop", value: "heavy_scroll" },
      { label: "Put the phone down, but the feelings stay with me", value: "sad_avoid" },
      { label: "Want to talk to someone about what I read", value: "sad_discuss" },
      { label: "Consciously do something to reset — exercise, nature, etc.", value: "concern_act" },
    ],
  },
  // Section 3: Emotional → Action Links
  {
    id: "q9",
    section: "Emotion → Action",
    sectionDesc: "What emotions actually move you to do something",
    text: "When has news actually caused you to take a real-world action (donate, vote, call a representative, attend something)?",
    options: [
      { label: "When I was angry about an injustice", value: "anger_act" },
      { label: "When I was afraid of a real consequence for myself or loved ones", value: "fear_act" },
      { label: "When I felt hopeful that action would matter", value: "hope_act" },
      { label: "I can't recall news directly leading me to action", value: "no_act" },
    ],
  },
  {
    id: "q10",
    section: "Emotion → Action",
    sectionDesc: "What emotions actually move you to do something",
    text: "Which emotional state makes you most likely to discuss news with others (friends, family, colleagues)?",
    options: [
      { label: "Anger or frustration — I need to process it out loud", value: "anger_discuss" },
      { label: "Worry or anxiety — I'm looking for reassurance", value: "fear_discuss" },
      { label: "Excitement or curiosity — I want to share something interesting", value: "awe_discuss" },
      { label: "Sadness — talking helps me cope", value: "sad_discuss" },
    ],
  },
  {
    id: "q11",
    section: "Emotion → Action",
    sectionDesc: "What emotions actually move you to do something",
    text: "Which feeling most reliably stops you from acting on news — even when you feel you should?",
    options: [
      { label: "Overwhelm — there's too much and I don't know where to start", value: "overwhelm_avoid" },
      { label: "Helplessness — I don't think individuals can make a difference", value: "sad_avoid" },
      { label: "Distrust — I'm not sure the story is accurate or complete", value: "skeptic_seek" },
      { label: "Fatigue — I've been emotionally drained by the news for too long", value: "disgust_avoid" },
    ],
  },
  {
    id: "q12",
    section: "Emotion → Action",
    sectionDesc: "What emotions actually move you to do something",
    text: "When you think about your ideal relationship with news, what feels most true?",
    options: [
      { label: "I want to stay fully informed even if it costs me emotionally", value: "fear_seek" },
      { label: "I want to be informed but set stronger limits on how much I consume", value: "structured_scroll" },
      { label: "I want to consume news that leads me toward action, not just reaction", value: "concern_act" },
      { label: "I want to reconnect with news after a long period of avoidance", value: "avoidant_scroll" },
    ],
  },
];

// ─── Scoring & Profiles ──────────────────────────────────────────────────────

function scoreAnswers(answers) {
  const counts = {};
  Object.values(answers).forEach((v) => {
    counts[v] = (counts[v] || 0) + 1;
  });

  // Derive dominant emotional driver
  const emotionMap = {
    fear_seek: "Fear/Anxiety",
    fear_share: "Fear/Anxiety",
    fear_discuss: "Fear/Anxiety",
    fear_act: "Fear/Anxiety",
    anger_share: "Anger",
    anger_avoid: "Anger",
    anger_discuss: "Anger",
    anger_act: "Anger",
    awe_share: "Awe/Hope",
    awe_seek: "Awe/Hope",
    awe_brief: "Awe/Hope",
    awe_discuss: "Awe/Hope",
    hope_act: "Awe/Hope",
    sad_discuss: "Sadness",
    sad_avoid: "Sadness",
    disgust_avoid: "Disgust",
    overwhelm_avoid: "Overwhelm",
    concern_act: "Motivated Concern",
    skeptic_seek: "Skepticism",
    no_act: "Disconnection",
    no_avoid: "Resilience",
    share_avoid: "Disconnection",
    heavy_scroll: "Anxiety Scrolling",
    structured_scroll: "Intentional Consumption",
    avoidant_scroll: "Avoidance",
    targeted_scroll: "Intentional Consumption",
  };

  const emotionCounts = {};
  Object.entries(counts).forEach(([key, val]) => {
    const emotion = emotionMap[key] || "Other";
    emotionCounts[emotion] = (emotionCounts[emotion] || 0) + val;
  });

  const dominant = Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0][0];

  // Determine behavior tendencies
  const seekCount = Object.entries(counts).filter(([k]) => k.includes("seek")).reduce((a, [, v]) => a + v, 0);
  const shareCount = Object.entries(counts).filter(([k]) => k.includes("share")).reduce((a, [, v]) => a + v, 0);
  const avoidCount = Object.entries(counts).filter(([k]) => k.includes("avoid")).reduce((a, [, v]) => a + v, 0);
  const discussCount = Object.entries(counts).filter(([k]) => k.includes("discuss")).reduce((a, [, v]) => a + v, 0);
  const actCount = Object.entries(counts).filter(([k]) => k.includes("act")).reduce((a, [, v]) => a + v, 0);

  return { dominant, emotionCounts, seekCount, shareCount, avoidCount, discussCount, actCount, raw: counts };
}

const PROFILES = {
  "Fear/Anxiety": {
    title: "The Vigilant Monitor",
    emoji: "👁️",
    color: "#E8A838",
    description:
      "Fear and anxiety are your dominant emotional lens for news. You consume news as a protective behavior — staying informed feels like staying safe. Research shows fear-driven news consumers tend to seek out more information (especially threat-related), but can tip into information overload, which paradoxically leads to avoidance.",
    strengths: ["Deeply informed on topics that matter to you", "Early awareness of emerging risks", "Strong motivation to act when threats feel personal"],
    watchFor: ["Doomscrolling loops — fear activates seeking, which finds more fear", "Confusing staying informed with staying safe", "Anxiety fatigue leading to sudden avoidance after periods of heavy consumption"],
    habits: {
      scrolling: "You likely scroll frequently, especially during periods of uncertainty. Your feed has probably learned to surface threatening content because that's what keeps your attention.",
      sharing: "You share news to warn others — your sharing is altruistic but can amplify fear in your network.",
      avoiding: "You may avoid news episodically when the anxiety becomes unbearable, then return with even higher intensity.",
      discussing: "You discuss news to process worry and seek reassurance — conversations can spiral if others amplify rather than ground your concerns.",
      acting: "Fear can be a powerful action driver when the threat feels personal and proximate. Abstract or distant threats often produce paralysis instead.",
    },
    research: "Research by Link (2025) found fear, anxiety, and worry are the strongest predictors of information seeking — but also that information overload triggers avoidance cycles.",
    tips: [
      "Set specific 'news windows' — two or three times a day — rather than continuous monitoring",
      "After a fear-triggering story, ask: 'What's one specific action I could take?' This converts anxiety into agency",
      "Notice when you're seeking information to manage anxiety vs. to inform a decision",
      "Deliberately seek out solutions-oriented journalism to balance threat-heavy content",
    ],
  },
  Anger: {
    title: "The Engaged Challenger",
    emoji: "🔥",
    color: "#D94F3D",
    description:
      "Anger is your dominant news emotion. Of all emotions, anger is the most reliably linked to sharing and action — which makes you a powerful force in your information network. Research consistently shows anger-driven content spreads further and faster than any other emotion. The question is whether that energy gets directed productively.",
    strengths: ["High motivation to act on injustice", "Natural advocate and mobilizer in your community", "Less likely to be passive in the face of wrongdoing"],
    watchFor: ["Sharing before verifying — anger speeds up the share impulse and bypasses critical evaluation", "Outrage fatigue — sustained anger without resolution becomes numbness", "The algorithm is feeding you more anger because it keeps you engaged"],
    habits: {
      scrolling: "You likely spend significant time in politically or socially charged news. Your engagement signals (comments, shares, reactions) have trained algorithms to deliver more rage-inducing content.",
      sharing: "You are among the most active sharers in your network. Research shows anger-driven tweets travel further and deeper than anxiety-driven ones. This is your superpower and your risk.",
      avoiding: "You may avoid news that makes you feel hopeless or sad, but find it hard to avoid content that makes you angry — it's paradoxically harder to disengage from.",
      discussing: "You discuss news with intensity and may dominate conversations. You process by externalizing — talking out loud helps you make sense of what you feel.",
      acting: "Anger is the emotion most reliably linked to real-world civic action — attending events, donating, contacting representatives. Channel it.",
    },
    research: "A 2023 study in Communication Research found anger-expressing tweets had deeper retweet chains and reached more people than anxiety-expressing tweets across all measures of virality.",
    tips: [
      "Before sharing, pause 60 seconds and ask: 'Is this verified? Am I spreading information or amplifying a feeling?'",
      "Redirect anger toward specific, actionable targets — organizations, representatives, campaigns",
      "Audit your feed: which sources are consistently making you angry? Are they informing you or activating you?",
      "Find one solutions story for every three outrage stories you consume",
    ],
  },
  "Awe/Hope": {
    title: "The Connective Amplifier",
    emoji: "✨",
    color: "#5B8FD4",
    description:
      "Awe and hope are your dominant emotional orientation to news. You are drawn to stories of human achievement, connection, and possibility — and you spread them. Research shows awe is one of the most shareable emotions and produces prosocial effects, including increased willingness to help others and engage in collective action.",
    strengths: ["Natural positivity amplifier in your network", "Less susceptible to outrage loops and doomscrolling", "Awe has been shown to increase civic engagement and community investment"],
    watchFor: ["Underexposure to genuinely important but difficult news", "Algorithms may be learning to serve you feel-good content at the expense of informative content", "Toxic positivity — avoiding difficult news can create blind spots"],
    habits: {
      scrolling: "Your scrolling is likely more pleasurable than anxious. You may gravitate toward certain uplifting newsletters, accounts, or communities that feel like a refuge from 'the doom.'",
      sharing: "You share good news readily and enthusiastically. Your shares tend to be warmly received, which reinforces the behavior.",
      avoiding: "You likely avoid consistently negative, cynical, or violent content. This is emotionally healthy but worth auditing for informational completeness.",
      discussing: "You bring a connective, hopeful energy to news discussions. People may seek you out as a counterweight to more anxious voices in your circle.",
      acting: "Hope and awe are strong drivers of community-oriented action — volunteering, donating, civic participation. Less effective for urgent political mobilization.",
    },
    research: "Research on awe shows it produces a 'small self' effect — reducing ego focus and increasing prosocial behavior. High-arousal positive emotions like awe are among the most virally shared content.",
    tips: [
      "Deliberately include one serious, difficult news source in your regular diet to complement your hopeful orientation",
      "Use your awe-sharing tendency intentionally — solutions journalism and positive civic stories need amplification",
      "Notice if 'hope content' is sometimes a way of avoiding rather than balancing difficult news",
      "Your emotional openness makes you a good bridge-builder in polarized conversations",
    ],
  },
  Sadness: {
    title: "The Empathic Processor",
    emoji: "🌧️",
    color: "#7B9EA6",
    description:
      "Sadness is your primary emotional response to news. Unlike anxiety or anger, sadness tends to slow you down and deepen engagement rather than accelerate it. Research shows sadness can actually sustain information engagement rather than trigger avoidance — but it also carries a risk of emotional exhaustion and withdrawal.",
    strengths: ["Deep empathy makes you a thoughtful consumer of complex human stories", "Less likely to share reactively — you process before acting", "Sadness-driven engagement tends toward discussion and depth rather than virality"],
    watchFor: ["Compassion fatigue — sustained sadness without outlet becomes numbness or withdrawal", "Sadness can make news feel abstractly heavy rather than personally actionable", "The feeling of helplessness that often accompanies sadness can suppress civic action"],
    habits: {
      scrolling: "Your scrolling may follow emotional waves — periods of deep engagement with difficult content followed by withdrawal. You're more likely to read deeply than to skim.",
      sharing: "You share less reactively than anger or fear-driven consumers, but when you do share, it's thoughtful — you tend to add context or personal reflection.",
      avoiding: "You may avoid news during periods of personal difficulty, when emotional resources are already depleted.",
      discussing: "Discussion is your primary coping mechanism — talking through difficult news helps you process and find meaning. You're often the person others turn to for emotional grounding.",
      acting: "Sadness can motivate action when it's tied to a clear, human-scale story — but abstract or systemic tragedies can produce helplessness. Concrete, proximate stories move you more.",
    },
    research: "Studies show sadness, unlike high-arousal emotions, tends to slow information processing and increase depth of engagement. It can motivate seeking social support through discussion.",
    tips: [
      "Build deliberate emotional recovery practices into your news diet — physical activity, creativity, time in nature",
      "Look for 'what's being done about this' angles on sad stories to connect empathy to agency",
      "Your tendency to discuss is healthy — but notice if discussions deepen sadness without resolution",
      "Consider solutions journalism outlets (e.g., The Solutions Story Tracker) that pair problems with human-scale responses",
    ],
  },
  "Motivated Concern": {
    title: "The Informed Activist",
    emoji: "🧭",
    color: "#4CAF84",
    description:
      "You are among the most psychologically healthy news consumers — you feel concern without being overwhelmed, and you channel it toward action rather than reaction. Research on news engagement suggests this combination of emotional activation and self-regulatory capacity is rare and represents an ideal balance.",
    strengths: ["You turn information into agency rather than anxiety", "Less susceptible to algorithmic emotional manipulation", "Your news consumption is more likely to translate into civic impact"],
    watchFor: ["Risk of underestimating how emotionally affected you are — suppressed emotion can build up", "Others in your network may be more emotionally activated; bridge-building is a skill worth developing", "Concern without vulnerability can sometimes come across as detachment"],
    habits: {
      scrolling: "Your scrolling is likely more intentional and structured than most. You probably have routines around news consumption rather than reactive checking.",
      sharing: "You share strategically — not to vent, but to inform. Your shares tend to include context and calls to action.",
      avoiding: "You set boundaries on news consumption by design rather than avoidance — a meaningful distinction.",
      discussing: "You bring grounding and perspective to news discussions. You may sometimes frustrate others who want to process emotions before problem-solving.",
      acting: "You are the most likely of all profiles to translate news directly into real-world action. The challenge is sustaining this without burning out.",
    },
    research: "Research on information seeking and action suggests that concern paired with perceived efficacy — belief that action is possible — is the strongest predictor of civic engagement.",
    tips: [
      "Your strength is modeling intentional consumption for others — consider making your habits visible",
      "Build emotional release practices even if you don't feel 'overwhelmed' — it prevents long-term fatigue",
      "Your network likely needs your grounding presence; show up in conversations where panic or despair dominate",
      "Continue auditing your sources for quality over quantity",
    ],
  },
  Skepticism: {
    title: "The Critical Evaluator",
    emoji: "🔍",
    color: "#9B7ED6",
    description:
      "Skepticism is your dominant orientation — you approach news as something to be evaluated rather than felt or acted upon immediately. This is a genuine epistemic strength in an era of misinformation, but research shows it can also suppress civic engagement when distrust becomes a default rather than a tool.",
    strengths: ["Highly resistant to misinformation and emotional manipulation", "Lateral reading and source-checking come naturally to you", "You slow down the misinformation pipeline in your network"],
    watchFor: ["Skepticism can become cynicism — a blanket dismissal of all information", "Action is often delayed or suppressed because 'the full story isn't in yet'", "You may frustrate people in your network who want to act now based on imperfect information"],
    habits: {
      scrolling: "You likely scroll with a running internal commentary of 'but is this actually true?' — which is healthy but can also make news consumption exhausting.",
      sharing: "You share rarely and carefully, often adding caveats. Your shares are reliable but infrequent.",
      avoiding: "You may avoid highly emotional content not because it upsets you but because you distrust its framing.",
      discussing: "You add enormous value to group discussions but may be perceived as a wet blanket. Your instinct to complicate simple narratives is often correct.",
      acting: "Skepticism is one of the stronger suppressors of civic action — 'I need more information' can become a permanent deferral. Watch for this.",
    },
    research: "Research on inoculation theory suggests that skepticism functions as psychological immunity against manipulation — but studies also show it can reduce trust in legitimate sources and suppress prosocial behavior.",
    tips: [
      "Distinguish between verifying information (healthy) and indefinitely deferring action (avoidance)",
      "Identify two or three sources you genuinely trust and use them as an anchor — not as your only input",
      "Practice 'good enough' information consumption: not everything requires full verification before forming a view",
      "Your skeptical voice is needed in group settings — learn to deliver it in ways that open conversation rather than close it",
    ],
  },
  Overwhelm: {
    title: "The Overloaded Observer",
    emoji: "🌊",
    color: "#E87060",
    description:
      "Overwhelm is your dominant news experience. The volume and intensity of news has outpaced your capacity to process and respond to it — a phenomenon researchers call 'information anxiety.' This is one of the fastest-growing patterns in news consumption, particularly among heavy social media users.",
    strengths: ["Deep awareness of how much is happening — you're not in denial", "Overwhelm often indicates high empathy and genuine concern", "You're motivated to find a better relationship with news"],
    watchFor: ["Overwhelm is a strong predictor of information avoidance — and avoidance leaves you less informed, not more protected", "The sense that 'everything is terrible' may be algorithmically amplified rather than accurate", "Chronic overwhelm without intervention can lead to news fatigue and civic disengagement"],
    habits: {
      scrolling: "Your scrolling may feel compulsive rather than intentional — you open news apps without quite knowing why, or to check 'if anything happened.'",
      sharing: "You may share less than you feel you 'should' because you're not sure what to say or what difference it makes.",
      avoiding: "Avoidance is your most common coping strategy, but it tends to be episodic — you return, feel overwhelmed, avoid again.",
      discussing: "Discussions can increase overwhelm if they don't move toward resolution. You may withdraw from news conversations even when you want to be involved.",
      acting: "Overwhelm is one of the strongest suppressors of action — you have the emotion but not the clarity or energy to channel it.",
    },
    research: "Research published in PMC found that information overload creates stress, fatigue, and exhaustion, leading to discontinuation of information seeking and ultimately information avoidance.",
    tips: [
      "Dramatically reduce the number of news sources — depth over breadth is more sustainable",
      "Replace push notifications with pull — check news on your schedule, not when it calls for you",
      "For every story that overwhelms you, ask: 'What is one small thing I could do?' This rebuilds the connection between information and agency",
      "Consider a structured news diet: one quality daily briefing, one longer weekly read, and deliberate disconnection outside those windows",
    ],
  },
  Disgust: {
    title: "The Disengaged Realist",
    emoji: "😶",
    color: "#8B9467",
    description:
      "Disgust is your dominant news emotion — a powerful response that typically drives withdrawal rather than engagement. Unlike anger (which approaches), disgust pulls you away from what you find morally offensive or corrupt. This produces a pattern of selective avoidance that can protect your emotional wellbeing but limit your civic engagement.",
    strengths: ["Strong moral clarity — you know what violates your values", "Less likely to be emotionally manipulated by content that offends you", "Disgust can be a realistic response to genuinely dysfunctional systems"],
    watchFor: ["Disgust-driven avoidance can become a permanent civic disengagement strategy", "The 'they're all the same' or 'nothing matters' mindset often grows from unprocessed disgust", "Your news avoidance may be larger than you realize"],
    habits: {
      scrolling: "You likely scroll less than most profiles, or scroll very selectively. You've curated your feed to exclude what repels you — but this can become its own bubble.",
      sharing: "You share infrequently and often share content that expresses moral critique rather than information.",
      avoiding: "Avoidance is your dominant news behavior — not always a problem, but worth examining whether it's protective or a form of disengagement.",
      discussing: "You discuss news from a position of moral weariness — conversations can become nihilistic without careful framing.",
      acting: "Disgust rarely produces action — it produces withdrawal. The key is identifying whether any source of hope or efficacy can cut through the disillusionment.",
    },
    research: "Research on discrete emotions and information behavior shows disgust reliably suppresses engagement and sharing, in contrast to anger which drives approach behaviors.",
    tips: [
      "Explore local or solutions-focused journalism — smaller stakes, more visible impact, less systemic disgust",
      "Find one person or organization doing work you respect and follow their story closely as an antidote to cynicism",
      "Distinguish between protective disengagement (choosing your news inputs carefully) and civic withdrawal (checking out entirely)",
      "Your moral clarity is a resource — find communities or causes that give it a constructive outlet",
    ],
  },
  Disconnection: {
    title: "The Detached Observer",
    emoji: "🪟",
    color: "#A0A0A0",
    description:
      "Your news relationship is characterized by emotional disconnection — you consume news without strong emotional reactions, and rarely feel moved to share, discuss, or act on what you read. This may be a deliberate protective strategy, a response to past burnout, or a longer pattern of civic disengagement.",
    strengths: ["Emotional stability — you're not easily manipulated by sensational content", "Can engage with difficult content without being destabilized", "Lower susceptibility to outrage spirals and doomscrolling"],
    watchFor: ["Disconnection can mean you're absorbing more emotional content than you realize, but suppressing the response", "Civic participation tends to drop significantly when emotional connection to news is absent", "Detachment may be masking fatigue or burnout rather than genuine equanimity"],
    habits: {
      scrolling: "You scroll out of habit more than urgency — news is something you do, not something you feel.",
      sharing: "You share rarely, and when you do, it feels somewhat effortful or obligatory.",
      avoiding: "You don't dramatically avoid news, but your engagement is shallow — you skim rather than absorb.",
      discussing: "News discussions feel flat to you, or you find yourself playing devil's advocate without having a real stake.",
      acting: "Action feels disconnected from news consumption — you may act on other motivations (personal experience, relationships) but not on what you read.",
    },
    research: "Studies on civic disengagement suggest emotional connection to news is a prerequisite for many forms of political and social participation — not sufficient alone, but necessary.",
    tips: [
      "Try reading one long-form narrative piece per week — personal stories in news create emotional connection better than headlines",
      "Find your entry point: what topics make you feel something? Start there and build outward",
      "Consider whether detachment is protective or has become a habit that no longer serves you",
      "Connecting with others who care about an issue can 'turn the emotion back on' more effectively than solo news consumption",
    ],
  },
};

const DEFAULT_PROFILE = PROFILES["Motivated Concern"];

// ─── Component ───────────────────────────────────────────────────────────────

export default function EmotionalNewsAssessment() {
  const [screen, setScreen] = useState("intro"); // intro | quiz | results
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [animating, setAnimating] = useState(false);

  const progress = (currentQ / QUESTIONS.length) * 100;
  const q = QUESTIONS[currentQ];

  function handleSelect(value) {
    setSelected(value);
  }

  function handleNext() {
    if (!selected) return;
    const newAnswers = { ...answers, [q.id]: selected };
    setAnswers(newAnswers);

    if (currentQ < QUESTIONS.length - 1) {
      setAnimating(true);
      setTimeout(() => {
        setCurrentQ(currentQ + 1);
        setSelected(null);
        setAnimating(false);
      }, 280);
    } else {
      const scored = scoreAnswers(newAnswers);
      const profile = PROFILES[scored.dominant] || DEFAULT_PROFILE;
      setResults({ ...scored, profile });
      setScreen("results");
      // Save to Supabase (fire-and-forget)
      saveResult({
        dominant: scored.dominant,
        emotionCounts: scored.emotionCounts,
        seekCount: scored.seekCount,
        shareCount: scored.shareCount,
        avoidCount: scored.avoidCount,
        discussCount: scored.discussCount,
        actCount: scored.actCount,
        rawAnswers: newAnswers,
      }).catch(() => {})
    }
  }

  function restart() {
    setScreen("intro");
    setCurrentQ(0);
    setAnswers({});
    setSelected(null);
    setResults(null);
    setActiveTab("profile");
  }

  const totalBehavior = results
    ? results.seekCount + results.shareCount + results.avoidCount + results.discussCount + results.actCount
    : 1;

  const behaviorBars = results
    ? [
        { label: "Seeking", count: results.seekCount, color: "#E8A838", icon: "🔍" },
        { label: "Sharing", count: results.shareCount, color: "#D94F3D", icon: "📤" },
        { label: "Avoiding", count: results.avoidCount, color: "#7B9EA6", icon: "🙈" },
        { label: "Discussing", count: results.discussCount, color: "#5B8FD4", icon: "💬" },
        { label: "Acting", count: results.actCount, color: "#4CAF84", icon: "⚡" },
      ]
    : [];

  const sectionName = q ? q.section : "";
  const prevSection = currentQ > 0 ? QUESTIONS[currentQ - 1].section : null;
  const isNewSection = prevSection !== sectionName;

  return (
    <div style={styles.root}>
      <div style={styles.grain} />

      {screen === "intro" && (
        <div style={styles.introWrap}>
          <div style={styles.introCard}>
            <div style={styles.badge}>EMOTION × NEWS</div>
            <h1 style={styles.introTitle}>
              What drives your<br />
              <span style={styles.titleAccent}>news behavior?</span>
            </h1>
            <p style={styles.introBody}>
              Research shows that different emotions — fear, anger, awe, sadness — lead to dramatically different
              news habits: what we seek, share, avoid, discuss, and act on. This assessment maps your emotional
              profile to your information behaviors, so you can understand your own patterns and become a more
              intentional news consumer.
            </p>
            <div style={styles.pillRow}>
              {["12 questions", "~4 minutes", "Based on peer-reviewed research"].map((t) => (
                <span key={t} style={styles.pill}>{t}</span>
              ))}
            </div>
            <button style={styles.startBtn} onClick={() => setScreen("quiz")}>
              Begin Assessment →
            </button>
            <p style={styles.introNote}>
              Grounded in research on emotion and information behavior, including work by Ekman, Link (2025),
              Brady et al. (2023), and the news-to-social-media emotion contagion literature.
            </p>
          </div>
        </div>
      )}

      {screen === "quiz" && q && (
        <div style={styles.quizWrap}>
          {/* Progress */}
          <div style={styles.progressBar}>
            <div style={{ ...styles.progressFill, width: `${progress}%` }} />
          </div>

          <div style={styles.quizCard}>
            <div style={styles.sectionLabel}>
              <span style={styles.sectionDot} />
              {q.section} — {q.sectionDesc}
            </div>

            <div style={{ ...styles.questionBlock, opacity: animating ? 0 : 1, transition: "opacity 0.25s" }}>
              <p style={styles.qCounter}>
                Question {currentQ + 1} of {QUESTIONS.length}
              </p>
              <h2 style={styles.qText}>{q.text}</h2>

              <div style={styles.optionsGrid}>
                {q.options.map((opt) => (
                  <button
                    key={opt.value}
                    style={{
                      ...styles.optionBtn,
                      ...(selected === opt.value ? styles.optionSelected : {}),
                    }}
                    onClick={() => handleSelect(opt.value)}
                  >
                    <span style={styles.optionCheck}>
                      {selected === opt.value ? "●" : "○"}
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.navRow}>
              {currentQ > 0 && (
                <button
                  style={styles.backBtn}
                  onClick={() => {
                    setCurrentQ(currentQ - 1);
                    setSelected(answers[QUESTIONS[currentQ - 1].id] || null);
                  }}
                >
                  ← Back
                </button>
              )}
              <button
                style={{ ...styles.nextBtn, ...(selected ? {} : styles.nextDisabled) }}
                onClick={handleNext}
                disabled={!selected}
              >
                {currentQ === QUESTIONS.length - 1 ? "See My Results →" : "Next →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === "results" && results && (
        <div style={styles.resultsWrap}>
          {/* Header */}
          <div style={{ ...styles.resultsHeader, borderColor: results.profile.color }}>
            <div style={styles.profileEmoji}>{results.profile.emoji}</div>
            <div>
              <div style={{ ...styles.profileType, color: results.profile.color }}>
                Your Emotional Profile
              </div>
              <h1 style={styles.profileTitle}>{results.profile.title}</h1>
              <div style={styles.dominantTag}>
                Dominant emotion: <strong>{results.dominant}</strong>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={styles.tabBar}>
            {[
              { id: "profile", label: "Profile" },
              { id: "behaviors", label: "News Behaviors" },
              { id: "tips", label: "Growth Tips" },
            ].map((tab) => (
              <button
                key={tab.id}
                style={{
                  ...styles.tab,
                  ...(activeTab === tab.id ? { ...styles.tabActive, borderColor: results.profile.color, color: results.profile.color } : {}),
                }}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div style={styles.tabContent}>
            {activeTab === "profile" && (
              <div>
                <p style={styles.profileDesc}>{results.profile.description}</p>

                <div style={styles.twoCol}>
                  <div style={styles.infoBox}>
                    <h3 style={styles.boxTitle}>✓ Your Strengths</h3>
                    {results.profile.strengths.map((s) => (
                      <div key={s} style={styles.listItem}>
                        <span style={{ color: "#4CAF84", marginRight: 8 }}>▸</span>{s}
                      </div>
                    ))}
                  </div>
                  <div style={styles.infoBox}>
                    <h3 style={styles.boxTitle}>⚠ Watch For</h3>
                    {results.profile.watchFor.map((s) => (
                      <div key={s} style={styles.listItem}>
                        <span style={{ color: results.profile.color, marginRight: 8 }}>▸</span>{s}
                      </div>
                    ))}
                  </div>
                </div>

                <div style={styles.researchBox}>
                  <span style={styles.researchLabel}>📚 Research basis</span>
                  <p style={styles.researchText}>{results.profile.research}</p>
                </div>
              </div>
            )}

            {activeTab === "behaviors" && (
              <div>
                <p style={styles.behaviorIntro}>
                  Based on your answers, here's how your emotional profile likely shows up across five key
                  news behaviors — and what the research says about each.
                </p>

                {/* Bar chart */}
                <div style={styles.chartArea}>
                  <h3 style={styles.chartTitle}>Your Behavioral Tendencies</h3>
                  <p style={styles.chartSub}>Relative strength of each behavior signal in your responses</p>
                  {behaviorBars.map((b) => (
                    <div key={b.label} style={styles.barRow}>
                      <div style={styles.barLabel}>
                        <span>{b.icon}</span>
                        <span>{b.label}</span>
                      </div>
                      <div style={styles.barTrack}>
                        <div
                          style={{
                            ...styles.barFill,
                            width: `${Math.max(4, (b.count / (totalBehavior || 1)) * 100)}%`,
                            background: b.color,
                          }}
                        />
                      </div>
                      <span style={styles.barVal}>{b.count}</span>
                    </div>
                  ))}
                </div>

                {/* Per-behavior detail */}
                {Object.entries(results.profile.habits).map(([key, desc]) => {
                  const labels = {
                    scrolling: { icon: "📱", title: "Scrolling" },
                    sharing: { icon: "📤", title: "Sharing" },
                    avoiding: { icon: "🙈", title: "Avoiding" },
                    discussing: { icon: "💬", title: "Discussing" },
                    acting: { icon: "⚡", title: "Acting" },
                  };
                  const l = labels[key];
                  return (
                    <div key={key} style={styles.habitCard}>
                      <div style={styles.habitHeader}>
                        <span style={styles.habitIcon}>{l.icon}</span>
                        <strong style={styles.habitTitle}>{l.title}</strong>
                      </div>
                      <p style={styles.habitDesc}>{desc}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === "tips" && (
              <div>
                <p style={styles.tipsIntro}>
                  These recommendations are drawn from research on emotion regulation, media literacy, and
                  information behavior — specifically calibrated to your profile.
                </p>
                {results.profile.tips.map((tip, i) => (
                  <div key={i} style={styles.tipCard}>
                    <div style={{ ...styles.tipNum, background: results.profile.color }}>{i + 1}</div>
                    <p style={styles.tipText}>{tip}</p>
                  </div>
                ))}

                <div style={styles.resourceBox}>
                  <h3 style={styles.resourceTitle}>Recommended Tools & Further Reading</h3>
                  {[
                    { name: "Paul Ekman Emotional Triggers Quiz", url: "https://www.paulekman.com/quizzes/emotional-triggers-quiz/", desc: "Identify your strongest emotional triggers across 7 universal emotions" },
                    { name: "Atlas of Emotions", url: "https://atlasofemotions.org", desc: "Interactive map of emotional states, triggers, and responses — built by Drs. Paul & Eve Ekman for the Dalai Lama" },
                    { name: "Bad News Game (Cambridge)", url: "https://www.getbadnews.com", desc: "Play-through inoculation against emotional manipulation tactics in news" },
                    { name: "AllSides Media Bias Ratings", url: "https://www.allsides.com/media-bias/ratings", desc: "Audit your regular news sources for political lean" },
                    { name: "Solutions Journalism Network", url: "https://www.solutionsjournalism.org", desc: "Find rigorous reporting on responses to problems — counterweight to negativity bias" },
                  ].map((r) => (
                    <div key={r.name} style={styles.resourceItem}>
                      <strong style={styles.resourceName}>{r.name}</strong>
                      <p style={styles.resourceDesc}>{r.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button style={styles.restartBtn} onClick={restart}>
            ↺ Retake Assessment
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = {
  root: {
    minHeight: "100vh",
    background: "#0D0E12",
    color: "#E8E4DC",
    fontFamily: "'Georgia', 'Times New Roman', serif",
    position: "relative",
    overflow: "hidden",
  },
  grain: {
    position: "fixed",
    inset: 0,
    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
    pointerEvents: "none",
    zIndex: 0,
  },

  // INTRO
  introWrap: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    padding: "2rem",
    position: "relative",
    zIndex: 1,
  },
  introCard: {
    maxWidth: 580,
    width: "100%",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 4,
    padding: "3rem 2.5rem",
  },
  badge: {
    display: "inline-block",
    fontSize: 11,
    letterSpacing: "0.15em",
    fontFamily: "'Courier New', monospace",
    color: "#888",
    border: "1px solid #333",
    borderRadius: 2,
    padding: "3px 10px",
    marginBottom: "1.5rem",
  },
  introTitle: {
    fontSize: "clamp(2rem, 5vw, 3rem)",
    fontWeight: 400,
    lineHeight: 1.15,
    margin: "0 0 1.25rem",
    letterSpacing: "-0.02em",
  },
  titleAccent: {
    fontStyle: "italic",
    color: "#C9A85C",
  },
  introBody: {
    fontSize: "1rem",
    lineHeight: 1.75,
    color: "#B0AAA0",
    marginBottom: "1.75rem",
  },
  pillRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: "2rem",
  },
  pill: {
    fontSize: 12,
    fontFamily: "'Courier New', monospace",
    color: "#888",
    background: "rgba(255,255,255,0.04)",
    border: "1px solid #2A2A2A",
    borderRadius: 20,
    padding: "3px 12px",
  },
  startBtn: {
    display: "block",
    width: "100%",
    background: "#C9A85C",
    color: "#0D0E12",
    border: "none",
    borderRadius: 3,
    padding: "1rem 2rem",
    fontSize: "1rem",
    fontFamily: "'Georgia', serif",
    fontWeight: 700,
    cursor: "pointer",
    letterSpacing: "0.02em",
    marginBottom: "1.5rem",
    transition: "opacity 0.2s",
  },
  introNote: {
    fontSize: 11,
    color: "#555",
    lineHeight: 1.6,
    fontFamily: "'Courier New', monospace",
    textAlign: "center",
  },

  // QUIZ
  quizWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minHeight: "100vh",
    padding: "0 1rem 4rem",
    position: "relative",
    zIndex: 1,
  },
  progressBar: {
    width: "100%",
    height: 2,
    background: "#1A1B20",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  progressFill: {
    height: "100%",
    background: "linear-gradient(90deg, #C9A85C, #E8A838)",
    transition: "width 0.4s ease",
  },
  quizCard: {
    maxWidth: 620,
    width: "100%",
    marginTop: "3rem",
    padding: "0 0.5rem",
  },
  sectionLabel: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 11,
    fontFamily: "'Courier New', monospace",
    color: "#666",
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    marginBottom: "2rem",
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "#C9A85C",
  },
  questionBlock: {},
  qCounter: {
    fontSize: 12,
    fontFamily: "'Courier New', monospace",
    color: "#555",
    marginBottom: "0.75rem",
  },
  qText: {
    fontSize: "clamp(1.1rem, 3vw, 1.35rem)",
    fontWeight: 400,
    lineHeight: 1.55,
    marginBottom: "2rem",
    letterSpacing: "-0.01em",
  },
  optionsGrid: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    marginBottom: "2.5rem",
  },
  optionBtn: {
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    textAlign: "left",
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 4,
    padding: "0.9rem 1.1rem",
    color: "#C8C4BC",
    fontSize: "0.92rem",
    fontFamily: "'Georgia', serif",
    lineHeight: 1.5,
    cursor: "pointer",
    transition: "all 0.15s",
  },
  optionSelected: {
    background: "rgba(201,168,92,0.1)",
    border: "1px solid rgba(201,168,92,0.4)",
    color: "#E8E4DC",
  },
  optionCheck: {
    color: "#C9A85C",
    fontSize: "1rem",
    flexShrink: 0,
    marginTop: 1,
  },
  navRow: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 12,
    alignItems: "center",
  },
  backBtn: {
    background: "transparent",
    border: "1px solid #333",
    color: "#888",
    borderRadius: 3,
    padding: "0.65rem 1.25rem",
    fontSize: "0.85rem",
    fontFamily: "'Georgia', serif",
    cursor: "pointer",
  },
  nextBtn: {
    background: "#C9A85C",
    color: "#0D0E12",
    border: "none",
    borderRadius: 3,
    padding: "0.75rem 1.75rem",
    fontSize: "0.92rem",
    fontFamily: "'Georgia', serif",
    fontWeight: 700,
    cursor: "pointer",
    transition: "opacity 0.2s",
  },
  nextDisabled: {
    opacity: 0.35,
    cursor: "not-allowed",
  },

  // RESULTS
  resultsWrap: {
    maxWidth: 680,
    margin: "0 auto",
    padding: "2.5rem 1.25rem 5rem",
    position: "relative",
    zIndex: 1,
  },
  resultsHeader: {
    display: "flex",
    alignItems: "flex-start",
    gap: "1.5rem",
    borderLeft: "3px solid",
    paddingLeft: "1.5rem",
    marginBottom: "2rem",
  },
  profileEmoji: {
    fontSize: "2.5rem",
    lineHeight: 1,
  },
  profileType: {
    fontSize: 11,
    fontFamily: "'Courier New', monospace",
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    marginBottom: "0.4rem",
  },
  profileTitle: {
    fontSize: "clamp(1.5rem, 4vw, 2.2rem)",
    fontWeight: 400,
    margin: "0 0 0.5rem",
    letterSpacing: "-0.02em",
  },
  dominantTag: {
    fontSize: "0.85rem",
    color: "#888",
    fontFamily: "'Courier New', monospace",
  },
  tabBar: {
    display: "flex",
    borderBottom: "1px solid #222",
    marginBottom: "2rem",
    gap: 0,
  },
  tab: {
    background: "none",
    border: "none",
    borderBottom: "2px solid transparent",
    color: "#666",
    padding: "0.75rem 1.25rem",
    fontSize: "0.88rem",
    fontFamily: "'Georgia', serif",
    cursor: "pointer",
    transition: "all 0.15s",
    marginBottom: -1,
  },
  tabActive: {
    borderBottom: "2px solid",
    color: "#C9A85C",
  },
  tabContent: {
    animation: "fadeIn 0.3s ease",
  },
  profileDesc: {
    fontSize: "1rem",
    lineHeight: 1.75,
    color: "#C0BAB0",
    marginBottom: "2rem",
    borderLeft: "2px solid #2A2A2A",
    paddingLeft: "1.25rem",
  },
  twoCol: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 16,
    marginBottom: "1.5rem",
  },
  infoBox: {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid #222",
    borderRadius: 4,
    padding: "1.25rem",
  },
  boxTitle: {
    fontSize: "0.8rem",
    fontFamily: "'Courier New', monospace",
    letterSpacing: "0.1em",
    color: "#888",
    textTransform: "uppercase",
    marginBottom: "0.75rem",
    fontWeight: 400,
  },
  listItem: {
    fontSize: "0.88rem",
    lineHeight: 1.6,
    color: "#B0AAA0",
    marginBottom: "0.5rem",
    display: "flex",
    alignItems: "flex-start",
  },
  researchBox: {
    background: "rgba(201,168,92,0.05)",
    border: "1px solid rgba(201,168,92,0.15)",
    borderRadius: 4,
    padding: "1.25rem",
    marginTop: "1.5rem",
  },
  researchLabel: {
    fontSize: 11,
    fontFamily: "'Courier New', monospace",
    color: "#C9A85C",
    letterSpacing: "0.1em",
    display: "block",
    marginBottom: "0.5rem",
  },
  researchText: {
    fontSize: "0.88rem",
    lineHeight: 1.7,
    color: "#A09890",
    margin: 0,
  },
  behaviorIntro: {
    fontSize: "0.95rem",
    lineHeight: 1.7,
    color: "#A09890",
    marginBottom: "2rem",
  },
  chartArea: {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid #222",
    borderRadius: 4,
    padding: "1.5rem",
    marginBottom: "2rem",
  },
  chartTitle: {
    fontSize: "0.9rem",
    fontWeight: 600,
    marginBottom: "0.25rem",
    fontFamily: "'Georgia', serif",
  },
  chartSub: {
    fontSize: "0.78rem",
    color: "#666",
    fontFamily: "'Courier New', monospace",
    marginBottom: "1.25rem",
  },
  barRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: "0.75rem",
  },
  barLabel: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    width: 90,
    fontSize: "0.82rem",
    color: "#AAA",
    flexShrink: 0,
  },
  barTrack: {
    flex: 1,
    height: 6,
    background: "#1A1B20",
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
    transition: "width 0.8s ease",
  },
  barVal: {
    width: 16,
    fontSize: "0.78rem",
    color: "#555",
    fontFamily: "'Courier New', monospace",
    textAlign: "right",
  },
  habitCard: {
    borderBottom: "1px solid #1E1E22",
    paddingBottom: "1.25rem",
    marginBottom: "1.25rem",
  },
  habitHeader: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: "0.5rem",
  },
  habitIcon: {
    fontSize: "1.1rem",
  },
  habitTitle: {
    fontSize: "0.88rem",
    fontFamily: "'Courier New', monospace",
    color: "#C9A85C",
    letterSpacing: "0.06em",
    fontWeight: 400,
  },
  habitDesc: {
    fontSize: "0.92rem",
    lineHeight: 1.7,
    color: "#A09890",
    margin: 0,
  },
  tipsIntro: {
    fontSize: "0.95rem",
    lineHeight: 1.7,
    color: "#A09890",
    marginBottom: "1.75rem",
  },
  tipCard: {
    display: "flex",
    gap: 16,
    alignItems: "flex-start",
    marginBottom: "1.25rem",
    background: "rgba(255,255,255,0.02)",
    border: "1px solid #1E1E22",
    borderRadius: 4,
    padding: "1.1rem",
  },
  tipNum: {
    width: 26,
    height: 26,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.78rem",
    fontFamily: "'Courier New', monospace",
    color: "#0D0E12",
    fontWeight: 700,
    flexShrink: 0,
  },
  tipText: {
    fontSize: "0.92rem",
    lineHeight: 1.7,
    color: "#C0BAB0",
    margin: 0,
  },
  resourceBox: {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid #222",
    borderRadius: 4,
    padding: "1.5rem",
    marginTop: "2rem",
  },
  resourceTitle: {
    fontSize: "0.82rem",
    fontFamily: "'Courier New', monospace",
    letterSpacing: "0.1em",
    color: "#888",
    textTransform: "uppercase",
    fontWeight: 400,
    marginBottom: "1.25rem",
  },
  resourceItem: {
    marginBottom: "1rem",
    paddingBottom: "1rem",
    borderBottom: "1px solid #1E1E22",
  },
  resourceName: {
    fontSize: "0.9rem",
    color: "#C9A85C",
    display: "block",
    marginBottom: "0.25rem",
    fontFamily: "'Georgia', serif",
    fontWeight: 400,
    fontStyle: "italic",
  },
  resourceDesc: {
    fontSize: "0.82rem",
    color: "#777",
    lineHeight: 1.6,
    margin: 0,
    fontFamily: "'Courier New', monospace",
  },
  restartBtn: {
    display: "block",
    margin: "2.5rem auto 0",
    background: "transparent",
    border: "1px solid #333",
    color: "#666",
    borderRadius: 3,
    padding: "0.65rem 1.5rem",
    fontSize: "0.85rem",
    fontFamily: "'Georgia', serif",
    cursor: "pointer",
  },
};

import type { ImmersiveContent } from "@/types/immersive-content";

export const mockImmersiveContent: ImmersiveContent = {
  title: "Introduction to Economic Systems",
  sections: [
    {
      id: "s1",
      title: "What Is an Economic System?",
      learning_objectives: [
        "Define what an economic system is and why it matters",
        "Understand the three fundamental economic questions every society must answer",
        "Identify the main types of economic systems",
      ],
      blocks: [
        {
          type: "interactive",
          game: {
            type: "micro_story",
            narrative: "It's 1991. A Soviet housewife named Anya wakes at 4 AM to stand in a bread line that stretches three blocks. By the time she reaches the counter, the shelves are empty — again. Across the ocean in New York, a Wall Street trader is choosing between seventeen brands of cereal. Same planet, same morning, two completely different economic systems.",
            transition: "Why does one country have bread lines while another has cereal aisles? The answer lies in how each society organizes its economy. Let's find out.",
          },
        },
        {
          type: "paragraph",
          text: "Imagine you're coaching a soccer team. You have 11 players, limited practice time, and one ball. How do you decide who plays where? Who gets extra training? That's essentially what every country in the world faces — but instead of players, they're managing **land**, **labor**, and **capital**.",
        },
        {
          type: "key_concept",
          term: "Economic System",
          definition:
            "The method a society uses to produce and distribute goods and services. Think of it as the 'playbook' for how a country manages its resources.",
        },
        {
          type: "analogy",
          text: "Just like a soccer academy decides how to allocate its best coaches, field time, and equipment to train players, a society must decide how to allocate its land, labor, and capital to meet everyone's needs.",
          interest_tag: "soccer",
        },
        {
          type: "interactive",
          game: {
            type: "quick_poll",
            question: "Before we dive in — who do you think should decide how a country's resources are used?",
            options: ["The government", "The people/market", "Traditional customs", "A mix of everything"],
            community_results: [
              { option: "The government", percentage: 15 },
              { option: "The people/market", percentage: 28 },
              { option: "Traditional customs", percentage: 5 },
              { option: "A mix of everything", percentage: 52 },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Every economic system must answer **three fundamental questions**: What goods and services should be produced? How should they be produced? And for whom should they be produced? The way a nation answers these questions defines its economic system.",
        },
        {
          type: "paragraph",
          text: "These aren't just abstract questions. They determine your daily life — from the price of your morning coffee to whether you can choose your own career. Different countries have answered these questions in radically different ways throughout history.",
        },
        {
          type: "image_placeholder",
          description:
            "Infographic showing the three fundamental economic questions (What? How? For whom?) with icons representing goods, factories, and people",
        },
        {
          type: "interactive",
          game: {
            type: "tap_to_reveal",
            prompt: "Tap each card to discover the four main types of economic systems",
            cards: [
              {
                front: "Traditional Economy",
                back: "Based on customs, traditions, and beliefs passed down through generations",
                emoji: "🏛️",
              },
              {
                front: "Command Economy",
                back: "Government makes all economic decisions and controls production",
                emoji: "🏭",
              },
              {
                front: "Market Economy",
                back: "Supply and demand determine what is produced; individuals make choices",
                emoji: "📈",
              },
              {
                front: "Mixed Economy",
                back: "Combines elements of market and command economies — most modern nations use this",
                emoji: "🔀",
              },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Most real-world economies are **mixed economies**. Even the United States, often seen as the champion of free markets, has government programs like Social Security and Medicare. And China, traditionally a command economy, has embraced significant market reforms since the 1980s.",
        },
        {
          type: "callout",
          style: "fun_fact",
          text: "North Korea is one of the last remaining pure **command economies** in the world. The government decides everything — from what crops farmers grow to what jobs citizens can have.",
        },
        {
          type: "interactive",
          game: {
            type: "fill_in_blank",
            sentence:
              "In a ___ economy, the government decides what to produce, how to produce it, and who gets the finished products.",
            blanks: [
              {
                position: 0,
                answer: "command",
                distractors: ["traditional", "market", "mixed"],
              },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Here's an interesting way to think about it: economic systems exist on a **spectrum**. On one end, you have total government control (command). On the other, complete individual freedom (market). Everyone else falls somewhere in between.",
        },
        {
          type: "interactive",
          game: {
            type: "slider_guess",
            question: "What percentage of the world's countries use some form of mixed economy?",
            unit: "%",
            min: 0,
            max: 100,
            correct: 85,
            tolerance: 10,
            fun_fact:
              "About 85% of countries operate mixed economies. Pure command or pure market economies are extremely rare in the modern world. Even Cuba has been slowly introducing market reforms!",
          },
        },
      ],
      mini_games: [],
      end_quiz: {
        title: "Chapter Check ✓",
        questions: [
          {
            type: "multiple_choice",
            question: "What is an economic system?",
            options: [
              "A way to count money",
              "The method a society uses to produce and distribute goods and services",
              "A type of government",
              "A banking regulation",
            ],
            correct: 1,
            explanation:
              "An economic system is the method used by a society to produce and distribute goods and services — it's the 'playbook' for managing resources.",
            difficulty: "easy",
            time_limit: 20,
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "In which type of economy does the government make all major economic decisions?",
            options: ["Traditional economy", "Command economy", "Market economy", "Mixed economy"],
            correct: 1,
            explanation:
              "In a command economy, the government controls all aspects of production. Think of it like a military — orders come from the top.",
            difficulty: "easy",
            time_limit: 15,
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "What are the three fundamental economic questions every society must answer?",
            options: [
              "Who, when, and where?",
              "What, how, and for whom?",
              "Why, how much, and when?",
              "Supply, demand, and price?",
            ],
            correct: 1,
            explanation:
              "Every economic system must answer: What should be produced? How should it be produced? For whom should it be produced?",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
          {
            type: "true_false",
            question: "The United States is a pure market economy with no government intervention.",
            correct: false,
            explanation:
              "False! The US is a mixed economy. Programs like Social Security, Medicare, and public education are all forms of government involvement in the economy.",
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "Which type of economic system do most modern nations use?",
            options: ["Traditional economy", "Command economy", "Market economy", "Mixed economy"],
            correct: 3,
            explanation:
              "About 85% of countries use mixed economies, combining elements of both market freedom and government regulation.",
            difficulty: "easy",
            time_limit: 15,
            points: 100,
          },
        ],
      },
    },
    {
      id: "s2",
      title: "Comparing Economic Systems",
      learning_objectives: [
        "Compare the advantages and disadvantages of each economic system",
        "Identify real-world examples of each system type",
        "Understand why most nations choose mixed economies",
      ],
      blocks: [
        {
          type: "paragraph",
          text: "Now that you know the four types, let's put them head-to-head. Each system has trade-offs — what works great for innovation might fail at equality, and vice versa.",
        },
        {
          type: "key_concept",
          term: "Opportunity Cost",
          definition:
            "The value of the next best alternative you give up when making a decision. Choosing one economic system means missing out on the benefits of another.",
        },
        {
          type: "analogy",
          text: "Think of it like picking your formation in a soccer game. Going with 4-3-3 gives you attack power but weakens your midfield. Going 5-4-1 is super defensive but you might never score. There's no perfect formation — just trade-offs.",
          interest_tag: "soccer",
        },
        {
          type: "interactive",
          game: {
            type: "spot_the_error",
            prompt: "Which of these statements about economic systems is WRONG? Tap the incorrect ones.",
            statements: [
              {
                text: "Traditional economies rely on government agencies to make production decisions.",
                is_correct: false,
                explanation:
                  "Wrong! Traditional economies rely on customs and traditions — not government. They're based on practices passed down through generations.",
              },
              {
                text: "Market economies use supply and demand to set prices.",
                is_correct: true,
                explanation:
                  "Correct! In a market economy, prices are determined by what buyers want (demand) and what sellers offer (supply).",
              },
              {
                text: "Most modern countries use a mixed economic system.",
                is_correct: true,
                explanation:
                  "Correct! About 85% of countries blend market and command elements into a mixed system.",
              },
              {
                text: "In a command economy, individuals decide what businesses to start.",
                is_correct: false,
                explanation:
                  "Wrong! In a command economy, the government controls business decisions, not individuals. Private entrepreneurship is typically restricted.",
              },
            ],
          },
        },
        {
          type: "paragraph",
          text: "**Traditional economies** are the oldest system. Imagine a farming village where your family has grown rice for 500 years. You grow rice because your parents did, and their parents before them. There's stability, sure, but also limited growth and innovation.",
        },
        {
          type: "paragraph",
          text: "**Command economies** promise equality — everyone gets a share. But history shows they often lead to inefficiency and shortages. When the government decides how many shoes to make, they might produce a million left shoes and forget about the right ones.",
        },
        {
          type: "callout",
          style: "tip",
          text: "A quick way to remember: **Traditional** = grandma's recipe, **Command** = the coach's strict playbook, **Market** = pick-up games where players decide, **Mixed** = organized league with refs.",
        },
        {
          type: "interactive",
          game: {
            type: "categorize",
            instruction: "Sort each real-world feature into the correct economic system",
            buckets: ["Traditional", "Command", "Market"],
            items: [
              { text: "Farmers grow the same crops their ancestors did", correct_bucket: 0 },
              { text: "Government sets the price of bread", correct_bucket: 1 },
              { text: "Entrepreneurs start businesses freely", correct_bucket: 2 },
              { text: "Five-year national production plans", correct_bucket: 1 },
              { text: "Barter is the main form of exchange", correct_bucket: 0 },
              { text: "Stock markets determine company value", correct_bucket: 2 },
            ],
          },
        },
        {
          type: "paragraph",
          text: "**Market economies** are innovation engines. Competition pushes businesses to create better products at lower prices. But without any regulation, the gap between rich and poor can grow dangerously wide.",
        },
        {
          type: "interactive",
          game: {
            type: "slider_guess",
            question: "In the US (a mixed economy), what percentage of GDP comes from the service sector?",
            unit: "%",
            min: 20,
            max: 95,
            correct: 77,
            tolerance: 8,
            fun_fact:
              "The US service sector (healthcare, tech, finance, education) accounts for about 77% of GDP. Manufacturing, once the backbone of the economy, now contributes less than 12%!",
          },
        },
        {
          type: "callout",
          style: "warning",
          text: "Don't fall into the trap of thinking one system is 'best.' Each has strengths in different contexts. A developing nation might benefit from more government direction, while an innovation-driven economy needs market freedom.",
        },
      ],
      mini_games: [],
      end_quiz: {
        title: "Chapter Check ✓",
        questions: [
          {
            type: "multiple_choice",
            question: "What is 'opportunity cost'?",
            options: [
              "The price of a product",
              "The value of the next best alternative given up",
              "The cost of starting a business",
              "A tax on economic activity",
            ],
            correct: 1,
            explanation:
              "Opportunity cost is what you give up when you choose one option over another. Every choice has a hidden cost!",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "Which economic system is most associated with innovation and competition?",
            options: ["Traditional", "Command", "Market", "Mixed"],
            correct: 2,
            explanation:
              "Market economies drive innovation through competition — businesses must create better products to survive.",
            difficulty: "easy",
            time_limit: 15,
            points: 100,
          },
          {
            type: "true_false",
            question: "Traditional economies are primarily based on government central planning.",
            correct: false,
            explanation:
              "False! Traditional economies are based on customs, traditions, and practices passed down through generations — not government planning.",
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "What is a major disadvantage of a command economy?",
            options: [
              "Too much innovation",
              "Inefficiency and shortages",
              "Too much individual freedom",
              "Lack of government control",
            ],
            correct: 1,
            explanation:
              "Command economies often suffer from inefficiency because central planners can't accurately predict what millions of people need.",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
        ],
      },
    },
    {
      id: "s3",
      title: "Traditional & Command Economies Deep Dive",
      learning_objectives: [
        "Distinguish between traditional and command economic systems",
        "Identify real-world examples of each system",
        "Understand the role of government control in command economies",
      ],
      blocks: [
        {
          type: "paragraph",
          text: "Let's zoom in on two systems that sit at opposite ends of the 'who decides' spectrum. **Traditional economies** let history decide. **Command economies** let the government decide. Both have survived for centuries — but for very different reasons.",
        },
        {
          type: "key_concept",
          term: "Traditional Economy",
          definition: "An economic system where decisions are based on customs, beliefs, and traditions passed down through generations. Think of it as 'we do it this way because we always have.'",
        },
        {
          type: "interactive",
          game: {
            type: "swipe_to_learn",
            prompt: "Swipe each feature to the correct economic system",
            left_label: "Traditional",
            right_label: "Command",
            cards: [
              { text: "Decisions based on customs and traditions", correct_side: "left" },
              { text: "Government controls all production", correct_side: "right" },
              { text: "Jobs passed down through families", correct_side: "left" },
              { text: "Five-year economic plans", correct_side: "right" },
              { text: "Barter system common", correct_side: "left" },
              { text: "State-owned factories", correct_side: "right" },
            ],
          },
        },
        {
          type: "paragraph",
          text: "In a traditional economy, your career is often decided at birth. If your father was a farmer, you'll be a farmer. If your mother wove cloth, you'll weave cloth. There's comfort in predictability — but not much room for innovation.",
        },
        {
          type: "interactive",
          game: {
            type: "bubble_pop",
            prompt: "Pop all the bubbles that are features of a COMMAND economy",
            bubbles: [
              { text: "Central planning", is_correct: true },
              { text: "Free market prices", is_correct: false },
              { text: "Government ownership", is_correct: true },
              { text: "Hereditary jobs", is_correct: false },
              { text: "Production quotas", is_correct: true },
              { text: "Consumer choice", is_correct: false },
              { text: "State-set wages", is_correct: true },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Command economies promise something appealing: **equality**. If the government controls everything, theoretically no one gets left behind. But in practice? The Soviet Union produced mountains of steel while citizens waited in line for bread.",
        },
        {
          type: "callout",
          style: "fun_fact",
          text: "In the Soviet Union, there were over 24 million different products that central planners had to manage. No computer or committee could handle that complexity — which is why shortages were constant.",
        },
        {
          type: "interactive",
          game: {
            type: "match_pairs",
            prompt: "Match each country to its primary economic system type",
            pairs: [
              { left: "North Korea", right: "Command economy" },
              { left: "United States", right: "Mixed (market-leaning)" },
              { left: "Amish communities", right: "Traditional economy" },
              { left: "Sweden", right: "Mixed (welfare state)" },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Here's a useful way to think about it: economic systems can be ranked by how much **government control** they involve. From zero control to total control, every country falls somewhere on this spectrum.",
        },
        {
          type: "interactive",
          game: {
            type: "drag_to_sort",
            prompt: "Arrange these from LEAST to MOST government control",
            items: ["Pure market economy", "Mixed economy (US-style)", "Mixed economy (Sweden-style)", "Command economy"],
            correct_order: [0, 1, 2, 3],
            explanation: "Pure market has minimal government, US-style mixed has moderate regulation, Sweden-style has extensive welfare programs, and command economies have total government control.",
          },
        },
        {
          type: "paragraph",
          text: "Let's test your muscle memory. Can you type out this key definition? Speed matters — the faster you can recall it, the better you know it.",
        },
        {
          type: "interactive",
          game: {
            type: "type_racer",
            prompt: "Type this definition as fast as you can!",
            target_text: "An economic system is the method a society uses to produce and distribute goods and services.",
            time_limit: 45,
          },
        },
        {
          type: "interactive",
          game: {
            type: "memory_match",
            prompt: "Flip cards to match economic terms with their definitions",
            pairs: [
              { content: "GDP", match: "Total value of goods and services produced" },
              { content: "Inflation", match: "General increase in prices over time" },
              { content: "Supply", match: "Amount of a good producers are willing to sell" },
              { content: "Demand", match: "Amount of a good consumers want to buy" },
              { content: "Scarcity", match: "Limited resources vs unlimited wants" },
              { content: "Opportunity Cost", match: "Value of the next best alternative given up" },
            ],
          },
        },
        {
          type: "interactive",
          game: {
            type: "speed_round",
            time_per_question: 8,
            questions: [
              { statement: "In a traditional economy, jobs are typically inherited from parents.", answer: true, explanation: "Traditional economies pass occupations down through generations." },
              { statement: "Command economies are driven by consumer demand.", answer: false, explanation: "Command economies are driven by government central planning, not consumer demand." },
              { statement: "North Korea operates a command economy.", answer: true, explanation: "North Korea is one of the last remaining centrally planned economies." },
              { statement: "The Soviet Union easily managed 24 million products through central planning.", answer: false, explanation: "The Soviet Union struggled with constant shortages because no committee could manage that complexity." },
              { statement: "Amish communities are an example of a traditional economy.", answer: true, explanation: "Amish communities rely on customs and traditions passed down through generations." },
            ],
          },
        },
      ],
      mini_games: [],
      end_quiz: {
        title: "Chapter Check ✓",
        questions: [
          {
            type: "multiple_choice",
            question: "What primarily drives decisions in a traditional economy?",
            options: ["Government planning", "Supply and demand", "Customs and traditions", "Corporate profits"],
            correct: 2,
            explanation: "Traditional economies are driven by customs, beliefs, and practices passed down through generations.",
            difficulty: "easy",
            time_limit: 15,
            points: 100,
          },
          {
            type: "true_false",
            question: "In a command economy, individuals freely choose their own careers.",
            correct: false,
            explanation: "False! In command economies, the government typically assigns jobs and controls career paths.",
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "Which country is the closest example of a pure command economy today?",
            options: ["China", "Russia", "North Korea", "Cuba"],
            correct: 2,
            explanation: "North Korea remains one of the most centrally planned economies in the world, with the government controlling nearly all economic activity.",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
        ],
      },
    },
    {
      id: "s4",
      title: "Market Forces & Global Trade",
      learning_objectives: [
        "Understand how supply and demand drive market economies",
        "Explain the components of GDP",
        "Trace the historical development of economic thought",
      ],
      blocks: [
        {
          type: "paragraph",
          text: "Markets are like living organisms. They respond, adapt, and sometimes crash. The magic of a market economy is that no single person is in charge — yet somehow, millions of decisions by individuals create an organized system. Adam Smith called this the **invisible hand**.",
        },
        {
          type: "key_concept",
          term: "Invisible Hand",
          definition: "Adam Smith's idea that individuals pursuing their own self-interest unintentionally benefit society as a whole. When you buy the cheapest phone, you're pushing companies to innovate and lower prices for everyone.",
        },
        {
          type: "interactive",
          game: {
            type: "flashcard_sprint",
            prompt: "Quick review — how well do you know these key economics terms?",
            cards: [
              { front: "Supply", back: "The amount of a good that producers are willing and able to sell at various prices" },
              { front: "Demand", back: "The amount of a good that consumers are willing and able to buy at various prices" },
              { front: "Equilibrium", back: "The price point where supply equals demand — the market 'sweet spot'" },
              { front: "Inflation", back: "A general increase in prices and fall in the purchasing value of money" },
              { front: "GDP", back: "Gross Domestic Product — the total value of all goods and services produced in a country in one year" },
            ],
          },
        },
        {
          type: "paragraph",
          text: "When the government increases spending, it sets off a chain reaction through the economy. More money flowing means more demand, which pushes prices up, which can lead to inflation. Understanding these **cause-and-effect chains** is key to thinking like an economist.",
        },
        {
          type: "interactive",
          game: {
            type: "cause_effect_chain",
            prompt: "Connect each cause to its economic effect",
            chain: [
              { cause: "Government increases spending", effect: "Aggregate demand rises" },
              { cause: "Aggregate demand rises", effect: "Businesses produce more goods" },
              { cause: "Businesses produce more goods", effect: "Employment increases" },
              { cause: "Too much demand, not enough supply", effect: "Prices rise (inflation)" },
            ],
            explanation: "This is the Keynesian multiplier effect: government spending ripples through the economy, boosting demand and employment, but can also trigger inflation if overdone.",
          },
        },
        {
          type: "paragraph",
          text: "Market economies and mixed economies share some DNA, but they're not the same. Let's map out exactly where they overlap and where they diverge.",
        },
        {
          type: "interactive",
          game: {
            type: "venn_diagram",
            prompt: "Drag each feature to the correct zone",
            label_a: "Pure Market",
            label_b: "Mixed Economy",
            items: [
              { text: "No government regulation", zone: "a" },
              { text: "Private property rights", zone: "both" },
              { text: "Public education system", zone: "b" },
              { text: "Profit motive drives business", zone: "both" },
              { text: "Social safety nets", zone: "b" },
              { text: "Zero taxes", zone: "a" },
              { text: "Free market competition", zone: "both" },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Market economies are built on interconnected concepts. Supply, demand, prices, competition — they all influence each other. Can you map out how they connect?",
        },
        {
          type: "interactive",
          game: {
            type: "concept_map",
            instruction: "Connect the economic concepts that directly influence each other",
            nodes: ["Supply", "Demand", "Price", "Competition", "Innovation", "Consumer Choice"],
            expected_connections: [
              [0, 2],
              [1, 2],
              [3, 4],
              [3, 2],
              [5, 1],
              [4, 0],
            ],
          },
        },
        {
          type: "paragraph",
          text: "GDP is the scoreboard of an economy. It measures everything a country produces in a year. But it's not just one number — it's built from four components. Can you assemble the formula?",
        },
        {
          type: "interactive",
          game: {
            type: "build_the_concept",
            prompt: "Build the GDP formula by arranging the components in order",
            pieces: [
              { text: "Consumer Spending (C)", order: 0 },
              { text: "Business Investment (I)", order: 1 },
              { text: "Government Spending (G)", order: 2 },
              { text: "Net Exports (X − M)", order: 3 },
            ],
            result_explanation: "GDP = C + I + G + (X − M). Consumer spending is the largest component in most developed economies, typically accounting for 60-70% of GDP.",
          },
        },
        {
          type: "paragraph",
          text: "Economic ideas didn't appear overnight. They evolved over centuries, shaped by wars, revolutions, and technological breakthroughs. Let's put the key milestones in order.",
        },
        {
          type: "interactive",
          game: {
            type: "timeline_builder",
            prompt: "Arrange these economic milestones in chronological order",
            events: [
              { text: "Barter systems emerge in ancient civilizations", correct_position: 0 },
              { text: "Mercantilism dominates European trade (1500s)", correct_position: 1 },
              { text: "Adam Smith publishes 'The Wealth of Nations' (1776)", correct_position: 2 },
              { text: "Karl Marx writes 'Das Kapital' (1867)", correct_position: 3 },
              { text: "Keynesian economics emerges after the Great Depression (1936)", correct_position: 4 },
            ],
            explanation: "Economic thought evolved from simple barter to mercantilism, then to free-market capitalism (Smith), socialist critique (Marx), and government intervention theory (Keynes).",
          },
        },
        {
          type: "interactive",
          game: {
            type: "hot_take",
            prompt: "What's your take?",
            statement: "Billionaires should not exist in a fair economic system",
            agree_argument: "Extreme wealth concentration means the system is rigged. No one 'earns' a billion dollars — they extract it from workers and favorable policies. A fairer system would redistribute excess wealth.",
            disagree_argument: "Billionaires create massive value through innovation (think smartphones, electric cars). Wealth isn't zero-sum — they grow the pie for everyone. Punishing success discourages the risk-taking that drives progress.",
            nuance: "The real question isn't whether billionaires should exist, but whether the systems that create them also provide fair opportunities and safety nets for everyone else. Most economists advocate for progressive taxation rather than wealth caps.",
          },
        },
        {
          type: "paragraph",
          text: "You've explored market forces, GDP, and economic history. Now prove you really get it — explain the invisible hand concept as if you're teaching a friend who's never taken an economics class.",
        },
        {
          type: "interactive",
          game: {
            type: "explain_back",
            prompt: "Explain Adam Smith's 'invisible hand' in your own words. Use an everyday example to illustrate how self-interest can benefit society.",
            min_words: 30,
            expected_key_points: [
              "Individuals act in their own self-interest",
              "Unintentionally benefits society as a whole",
              "Market prices coordinate supply and demand",
              "Competition drives quality and lower prices",
            ],
            scoring: { per_key_point: 20, clarity_bonus: 10, analogy_bonus: 10 },
          },
        },
      ],
      mini_games: [],
      end_quiz: {
        title: "Chapter Check ✓",
        questions: [
          {
            type: "multiple_choice",
            question: "What does the 'invisible hand' refer to in economics?",
            options: [
              "Government regulation of markets",
              "Self-interest unintentionally benefiting society",
              "Secret trade agreements between nations",
              "The stock market's unpredictability",
            ],
            correct: 1,
            explanation: "Adam Smith's 'invisible hand' describes how individuals pursuing their own interests can unintentionally create benefits for society through market mechanisms.",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
          {
            type: "multiple_choice",
            question: "What are the four components of GDP?",
            options: [
              "Stocks, Bonds, Real Estate, Currency",
              "Consumer Spending, Investment, Government Spending, Net Exports",
              "Agriculture, Manufacturing, Services, Technology",
              "Income, Savings, Taxes, Debt",
            ],
            correct: 1,
            explanation: "GDP = C + I + G + (X-M): Consumer spending, Business investment, Government spending, and Net exports.",
            difficulty: "medium",
            time_limit: 20,
            points: 100,
          },
          {
            type: "true_false",
            question: "Adam Smith published 'The Wealth of Nations' before Karl Marx wrote 'Das Kapital'.",
            correct: true,
            explanation: "True! Smith published in 1776, nearly a century before Marx's 'Das Kapital' in 1867.",
            points: 100,
          },
        ],
      },
    },
    {
      id: "s5",
      title: "Applied Economics & Final Review",
      learning_objectives: [
        "Apply economic concepts to real-world scenarios",
        "Evaluate arguments for and against globalization",
        "Demonstrate comprehensive understanding through a boss battle challenge",
      ],
      blocks: [
        {
          type: "paragraph",
          text: "You've learned the theory. Now it's time to **apply** it. Real economics isn't about memorizing definitions — it's about making decisions when the stakes are high and the answers aren't obvious.",
        },
        {
          type: "interactive",
          game: {
            type: "scenario_simulator",
            prompt: "Economic Advisor Simulation",
            scenario: "You are the chief economic advisor to a small island nation that just discovered massive oil reserves. The country currently has a traditional fishing economy with low GDP but high social cohesion. Foreign companies want to invest billions to extract the oil. What do you recommend?",
            choices: [
              {
                text: "Allow unrestricted foreign investment",
                outcome: "GDP skyrockets 400% in 5 years. But foreign companies take 80% of profits overseas. Local fishing communities are displaced. Income inequality soars. Environmental damage threatens tourism.",
                is_best: false,
              },
              {
                text: "Create a state-owned oil company",
                outcome: "Slower development but the nation keeps all profits. However, lack of expertise leads to inefficiency and a major oil spill in year 3. Government corruption becomes a concern.",
                is_best: false,
              },
              {
                text: "Negotiate a mixed partnership with profit-sharing",
                outcome: "Foreign expertise + local ownership. 50/50 profit split funds education and infrastructure. Fishing communities are retrained. GDP grows 200% sustainably. A sovereign wealth fund secures the future.",
                is_best: true,
              },
              {
                text: "Reject oil development entirely",
                outcome: "Social cohesion preserved, but neighboring nations develop their oil and gain economic power. Brain drain accelerates as young people leave for better opportunities abroad.",
                is_best: false,
              },
            ],
            debrief: "This scenario mirrors real cases like Norway (sovereign wealth fund success) vs. Nigeria (resource curse). The key insight: natural resources are only beneficial when paired with strong institutions, education investment, and long-term planning.",
          },
        },
        {
          type: "paragraph",
          text: "One of the most debated topics in economics is **globalization**. Does connecting the world's economies help everyone, or does it create winners and losers? Let's explore both sides.",
        },
        {
          type: "interactive",
          game: {
            type: "debate_mode",
            prompt: "The Great Globalization Debate",
            topic: "Globalization benefits developing countries more than it harms them",
            side_a: "Pro-Globalization",
            side_b: "Anti-Globalization",
            arguments_a: [
              "Access to global markets has lifted over 1 billion people out of extreme poverty since 1990",
              "Technology transfer from developed nations accelerates industrialization",
              "Foreign direct investment creates jobs and builds infrastructure",
              "Competition drives innovation and lowers consumer prices",
            ],
            arguments_b: [
              "Multinational corporations exploit cheap labor in developing nations",
              "Local industries can't compete with subsidized foreign imports",
              "Cultural homogenization erodes traditional ways of life",
              "Environmental regulations are weakened to attract foreign investment",
            ],
            verdict: "The evidence suggests globalization has been a net positive for poverty reduction, but its benefits are unevenly distributed. The key is strong domestic institutions that can negotiate fair terms and protect workers' rights.",
          },
        },
        {
          type: "paragraph",
          text: "They say the best way to learn something is to teach it. An AI student wants to understand economic systems — can you explain it clearly enough for them to pass a test?",
        },
        {
          type: "interactive",
          game: {
            type: "teach_ai",
            topic: "the difference between market and command economies",
            max_exchanges: 4,
            evaluation_criteria: [
              "Explains who makes economic decisions in each system",
              "Mentions real-world examples like US, North Korea, or Soviet Union",
              "Discusses trade-offs like innovation vs equality",
              "Uses clear, simple language a beginner could follow",
            ],
            scoring: { per_criteria_met: 20, teaching_quality_bonus: 20 },
          },
        },
        {
          type: "callout",
          style: "tip",
          text: "In economics, the answer is almost never 'always good' or 'always bad.' The best economists think in trade-offs, not absolutes.",
        },
        {
          type: "interactive",
          game: {
            type: "daily_challenge",
            prompt: "Daily Challenge",
            question: "Which economic concept explains why you can't have everything you want?",
            options: ["Inflation", "Scarcity", "Monopoly", "Elasticity"],
            correct: 1,
            explanation: "Scarcity is the fundamental economic problem: unlimited wants but limited resources. It's why every society needs an economic system to allocate resources.",
            difficulty: "easy",
          },
        },
        {
          type: "paragraph",
          text: "You've been studying hard. Before the final boss battle, let's take a breather. Research shows that short breaks improve retention by up to 30%.",
        },
        {
          type: "interactive",
          game: {
            type: "breathing_break",
            prompt: "Koda says: Time for a break!",
            message: "You've been crushing it! Let's take 3 deep breaths before the final challenge.",
            duration_seconds: 24,
            tip: "Studies show that deep breathing activates your parasympathetic nervous system, reducing stress and improving focus for learning.",
          },
        },
        {
          type: "paragraph",
          text: "Alright, you're refreshed and ready. Time for the **ultimate test** — a boss battle that covers everything you've learned. Help Koda defeat the Knowledge Guardian!",
        },
        {
          type: "interactive",
          game: {
            type: "boss_battle",
            prompt: "Final Boss: The Knowledge Guardian",
            boss_name: "Knowledge Guardian",
            boss_hp: 100,
            questions: [
              {
                question: "What are the three fundamental economic questions?",
                options: ["Who, what, when", "What, how, for whom", "Supply, demand, price", "Save, spend, invest"],
                correct: 1,
                damage: 20,
              },
              {
                question: "In a market economy, prices are determined by...",
                options: ["Government committees", "Supply and demand", "International treaties", "Random chance"],
                correct: 1,
                damage: 20,
              },
              {
                question: "What does GDP stand for?",
                options: ["General Domestic Price", "Gross Domestic Product", "Global Development Plan", "Government Debt Payment"],
                correct: 1,
                damage: 20,
              },
              {
                question: "Adam Smith's 'invisible hand' refers to...",
                options: ["Government regulation", "Self-interest benefiting society", "Hidden taxes", "Secret trade deals"],
                correct: 1,
                damage: 20,
              },
              {
                question: "Which is NOT a component of GDP?",
                options: ["Consumer spending", "Government spending", "Stock prices", "Net exports"],
                correct: 2,
                damage: 20,
              },
            ],
          },
        },
        {
          type: "paragraph",
          text: "Amazing work! You've conquered the economics fundamentals. Want to see how you stack up against your friends? Share this challenge and see who really knows their economics!",
        },
        {
          type: "interactive",
          game: {
            type: "challenge_a_friend",
            prompt: "Economics Challenge — Can your friends beat your score?",
            questions: [
              {
                question: "What type of economy do most modern nations use?",
                options: ["Traditional", "Command", "Market", "Mixed"],
                correct: 3,
              },
              {
                question: "Opportunity cost is...",
                options: ["The price of a product", "The value of the next best alternative given up", "A government tax", "The cost of starting a business"],
                correct: 1,
              },
              {
                question: "Which country is closest to a pure command economy?",
                options: ["Japan", "North Korea", "Germany", "Brazil"],
                correct: 1,
              },
            ],
          },
        },
      ],
      mini_games: [],
      end_quiz: {
        title: "Final Exam ✓",
        questions: [
          {
            type: "multiple_choice",
            question: "A country discovers oil but has no expertise to extract it. What economic concept best describes their situation?",
            options: ["Inflation", "Scarcity of human capital", "Trade deficit", "Market failure"],
            correct: 1,
            explanation: "The country has natural resources but lacks the human capital (skilled workers, knowledge) to utilize them — a classic scarcity problem.",
            difficulty: "hard",
            time_limit: 25,
            points: 200,
          },
          {
            type: "multiple_choice",
            question: "Norway's sovereign wealth fund is an example of...",
            options: [
              "Command economy planning",
              "Traditional economic practices",
              "Smart resource management in a mixed economy",
              "Pure market capitalism",
            ],
            correct: 2,
            explanation: "Norway uses oil revenues to fund a sovereign wealth fund, combining market extraction with government stewardship — a hallmark of a well-managed mixed economy.",
            difficulty: "hard",
            time_limit: 25,
            points: 200,
          },
          {
            type: "true_false",
            question: "Globalization has been universally beneficial for all developing countries without any negative effects.",
            correct: false,
            explanation: "False! While globalization has reduced poverty overall, its benefits are unevenly distributed. Some communities face job losses, environmental damage, and cultural disruption.",
            points: 200,
          },
          {
            type: "multiple_choice",
            question: "What is the 'resource curse'?",
            options: [
              "When a country runs out of natural resources",
              "When resource-rich countries paradoxically have poor economic growth",
              "When resources are too expensive to extract",
              "When countries fight wars over resources",
            ],
            correct: 1,
            explanation: "The resource curse (or paradox of plenty) describes how countries with abundant natural resources often have less economic growth and worse development outcomes than resource-poor countries.",
            difficulty: "hard",
            time_limit: 25,
            points: 200,
          },
        ],
      },
    },
  ],
};

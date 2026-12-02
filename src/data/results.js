// Results page: two case studies, word for word as the owner sent them.
// Labels ("Case Study 01") and section names are display labels. `mark` lists words of the text
// that get the ink circle (the text itself is never edited). `results: null` means no text.
export const results = {
  heading: 'Results',
  meta: 'Case studies by Radwa Salah: social media strategy and the results it brought.',
  sections: { challenge: 'THE CHALLENGE', strategy: 'THE STRATEGY', approach: 'THE APPROACH', results: 'THE RESULTS' },
  screenLabel: 'Open the results screen',
  cases: [
    {
      label: 'Case Study 01',
      title: 'Social Media Marketing | Saudi Fashion Brand',
      subtitle: null,
      challenge: 'The main objective was to attract new followers, increase brand visibility, and turn potential customers into interested buyers in a competitive fashion market.',
      strategyIntro: 'I started with in-depth market research and a comprehensive marketing plan to understand the market and identify the right audience.',
      strategy: [
        { name: 'Target Audience & Buyer Persona:', text: 'Defined the ideal customers, their interests, preferences, and purchasing behavior.' },
        { name: 'Trend Research:', text: 'Monitored trending content, viral sounds, and popular formats to create more discoverable and engaging content.' },
        { name: 'Pain Point Marketing:', text: "Identified customers' concerns and buying barriers, then addressed them through strategic content." },
        { name: 'Content Direction:', text: 'Created Reels, posts, and Stories highlighting fabric quality, product details, and the value of each dress to build trust and encourage purchases.' },
        { name: 'Content Consistency:', text: 'Maintained a frequent and consistent publishing schedule to keep the brand active, visible, and connected with its audience.' },
        { name: 'Social SEO Optimization:', text: 'Used keyword-rich ALT text descriptions on Meta to improve content discoverability and increase the chances of reaching relevant audiences.' },
        { name: 'Engagement Campaigns:', text: 'Launched contests and interactive activities to increase audience participation and attract new followers.' },
        { name: 'Paid Promotion:', text: 'Boosted selected Reels to expand reach, improve visibility, and support content performance.' },
      ],
      approach: 'Rather than simply showcasing dresses, I focused on understanding what makes customers hesitate before buying and creating content that answers their questions, builds confidence, and inspires them to take action.',
      results: 'Consistent content. Strategic visibility. A brand designed to get noticed.',
      image: 'case-study-01',
      alt: 'Case Study 01 results dashboard',
      // Ink circle: one word in the challenge, one in the approach.
      mark: { challenge: ['buyers'], approach: ['hesitate'] },
    },
    {
      label: 'Case Study 02',
      title: 'FROM STRATEGY TO ORGANIC GROWTH',
      subtitle: null,
      challenge: 'The goal was to build a strong social media presence and achieve measurable growth organically, without relying on paid advertising.',
      strategyIntro: 'I started by developing a comprehensive marketing plan built around research and strategic analysis.',
      strategy: [
        { name: 'SWOT Analysis:', text: "Identified the brand's strengths, weaknesses, opportunities, and threats." },
        { name: 'Competitor Analysis:', text: 'Studied competitors, their strategies, content styles, and market positioning, while continuously monitoring their activities to stay updated on market movements.' },
        { name: 'Trend Monitoring:', text: "Kept track of emerging trends and relevant content formats to identify opportunities and keep the brand's content fresh and engaging." },
        { name: 'Market Research:', text: 'Analyzed market trends, audience behavior, and customer needs.' },
        { name: 'Sales Team Coordination:', text: "Worked closely with the sales team to understand customers' most frequently asked questions, concerns, and objections, then used these insights to shape content that addressed their needs and built trust." },
        { name: 'Content Strategy:', text: 'Developed creative social media ideas tailored to the target audience and market demands.' },
        { name: 'Strategic Execution:', text: 'Turned research and insights into a structured content plan designed to increase reach, engagement, and brand awareness.' },
      ],
      approach: null,
      results: null,
      image: 'case-study-02',
      alt: 'Case Study 02 results dashboard',
      mark: { challenge: ['presence', 'organically'], approach: [] },
    },
  ],
};

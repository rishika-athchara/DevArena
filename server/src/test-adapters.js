import fs from 'fs';

async function testAll() {
  console.log('Testing Platform Endpoints...\n');

  // 1. Codeforces
  try {
    const cfRes = await fetch('https://codeforces.com/api/contest.list?gym=false');
    const cfData = await cfRes.json();
    const cfUpcoming = (cfData.result || []).filter(c => c.phase === 'BEFORE');
    console.log('✅ Codeforces:', cfUpcoming.length, 'upcoming contests.');
    if (cfUpcoming.length > 0) {
      console.log('   Sample:', cfUpcoming[0].name, '| Start:', new Date(cfUpcoming[0].startTimeSeconds * 1000).toISOString());
    }
  } catch (err) {
    console.error('❌ Codeforces error:', err.message);
  }

  // 2. CodeChef
  try {
    const ccRes = await fetch('https://www.codechef.com/api/list/contests/all?sort_by=START&sorting_order=asc');
    const ccData = await ccRes.json();
    const ccUpcoming = ccData.future_contests || [];
    console.log('✅ CodeChef:', ccUpcoming.length, 'future contests.');
    if (ccUpcoming.length > 0) {
      console.log('   Sample:', ccUpcoming[0].contest_name, '| Start:', ccUpcoming[0].contest_start_date_iso);
    }
  } catch (err) {
    console.error('❌ CodeChef error:', err.message);
  }

  // 3. LeetCode
  try {
    const lcRes = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0' },
      body: JSON.stringify({
        query: 'query { upcomingContests { title titleSlug startTime duration } }'
      })
    });
    const lcData = await lcRes.json();
    const lcUpcoming = lcData?.data?.upcomingContests || [];
    console.log('✅ LeetCode:', lcUpcoming.length, 'upcoming contests.');
    if (lcUpcoming.length > 0) {
      console.log('   Sample:', lcUpcoming[0].title, '| Start:', new Date(lcUpcoming[0].startTime * 1000).toISOString());
    }
  } catch (err) {
    console.error('❌ LeetCode error:', err.message);
  }

  // 4. HackerEarth
  try {
    const heRes = await fetch('https://www.hackerearth.com/api/events/upcoming/');
    const heData = await heRes.json();
    const heUpcoming = (heData.response || []).filter(e => e.status === 'UPCOMING' || e.status === 'ONGOING');
    console.log('✅ HackerEarth:', heUpcoming.length, 'upcoming/ongoing contests.');
    if (heUpcoming.length > 0) {
      console.log('   Sample:', heUpcoming[0].title, '| Start:', heUpcoming[0].start_utc_tz || heUpcoming[0].start_tz);
    }
  } catch (err) {
    console.error('❌ HackerEarth error:', err.message);
  }

  // 5. AtCoder
  try {
    const acRes = await fetch('https://atcoder.jp/contests/');
    const html = await acRes.text();
    const upcomingIdx = html.indexOf('id="contest-table-upcoming"');
    if (upcomingIdx !== -1) {
      const sub = html.substring(upcomingIdx, upcomingIdx + 12000);
      const matches = sub.match(/<a href="\/contests\/([^"]+)">([^<]+)<\/a>/g) || [];
      console.log('✅ AtCoder:', matches.length, 'contest references found.');
      if (matches.length > 0) {
        console.log('   Sample match:', matches[0]);
      }
    }
  } catch (err) {
    console.error('❌ AtCoder error:', err.message);
  }

  // 6. HackerRank
  try {
    const hrRes = await fetch('https://www.hackerrank.com/rest/contests/upcoming');
    const hrData = await hrRes.json();
    const hrModels = hrData?.models || [];
    console.log('✅ HackerRank:', hrModels.length, 'upcoming contests.');
  } catch (err) {
    console.error('❌ HackerRank error:', err.message);
  }

  // 7. GeeksforGeeks
  try {
    const gfgRes = await fetch('https://practiceapi.geeksforgeeks.org/api/vr/events/?page_number=1&sub_type=all&type=contest');
    const gfgData = await gfgRes.json();
    const gfgEvents = gfgData?.results?.upcoming || gfgData?.results?.events || [];
    console.log('✅ GeeksforGeeks:', gfgEvents.length, 'contests found.');
    if (gfgEvents.length > 0) {
      console.log('   Sample:', gfgEvents[0].name || gfgEvents[0].title);
    }
  } catch (err) {
    console.error('❌ GeeksforGeeks error:', err.message);
  }
}

testAll();

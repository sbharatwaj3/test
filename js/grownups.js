// The "For grown-ups" page: what the games cover, and the research behind the design.

export function grownupsHTML() {
  return `
  <article class="grown">
    <h1>For grown-ups</h1>
    <p>Block Workshop is a set of short math games for second graders (ages 7 to 8). Each game has three levels and rounds of five questions. There are no timers, accounts or ads.</p>

    <h2>What your child practices</h2>
    <div class="tablewrap">
      <table>
        <thead><tr><th>Game</th><th>What children do</th><th>Grade 2 standard</th></tr></thead>
        <tbody>
          <tr><td>Build It</td><td>Build and read numbers with hundreds, tens and ones.</td><td>2.NBT.A.1</td></tr>
          <tr><td>Ten Frame Friends</td><td>Add within 20, including making a ten.</td><td>2.OA.B.2</td></tr>
          <tr><td>Frog Hop</td><td>Add and subtract within 100 by hopping tens and ones.</td><td>2.NBT.B.5</td></tr>
          <tr><td>Bigger or Smaller</td><td>Compare numbers with &lt;, = and &gt;.</td><td>2.NBT.A.4</td></tr>
          <tr><td>Pairs and Skips</td><td>Tell odd from even. Skip count by 2s, 5s, 10s and 100s.</td><td>2.OA.C.3, 2.NBT.A.2</td></tr>
          <tr><td>Story Problems</td><td>Solve one- and two-step word problems.</td><td>2.OA.A.1</td></tr>
        </tbody>
      </table>
    </div>
    <p style="margin-top:12px">Standard numbers follow the national Grade 2 math standards. Wording and numbering differ a little between states, for example in the
      <a href="https://ospi.k12.wa.us/sites/default/files/2022-12/mathstandards_grade2.pdf">Washington state version</a>. Check your state's own document for exact wording.</p>

    <h2>Why it is built this way</h2>
    <ul>
      <li><strong>Concrete first, then numerals.</strong> Fyfe, McNeil, Son and Goldstone
        <a href="https://www.doi.org/10.1007/S10648-014-9249-3">(2014)</a> recommend starting with concrete materials and gradually fading to abstract ones.
        Early levels here use blocks, dots and pictures. Later levels use numerals alone.</li>
      <li><strong>Connect the objects to the numbers.</strong> A
        <a href="https://www.uv.es/tamin/master_da/articulo_metaanalisis_manipulativo.pdf">meta-analysis of 55 studies</a> found an average benefit for hands-on materials, but the results were inconsistent,
        and other work reports children can struggle to carry what they learn with objects over to written problems.
        So every picture here sits next to its numeral.</li>
      <li><strong>Choice, feedback and challenge over points.</strong> Research on
        <a href="https://www.mdpi.com/2227-7102/13/5/487">gamified lessons for second graders</a> separates shallow rewards (points, badges) from deeper designs that support intrinsic motivation.
        A <a href="https://link.springer.com/article/10.1007/s10648-025-10108-1">2025 review</a> uses self-determination theory: autonomy, competence and relatedness.
        An <a href="https://deepblue.lib.umich.edu/bitstream/2027.42/92095/1/bjet1197.pdf">earlier study of second graders</a> links clear goals, learner control and challenging tasks with feedback to learning.
        Here, children pick their own game, the level adjusts to them, and a wrong answer gets a hint, never a penalty.</li>
      <li><strong>Our own design choices.</strong> No timers, no leaderboards, large buttons, one question at a time,
        and a read-aloud button on every question for children still building reading fluency. These are our decisions, not findings from a particular study.</li>
    </ul>
    <p class="callout">Research on this age group is small and mixed, and none of these studies tested this site. Treat the games as practice, not as a guarantee of results.</p>

    <h2>Tips for playing together</h2>
    <ul>
      <li>Sit with your child for the first round. Let them hold the mouse or tap the screen.</li>
      <li>Ask "How did you know?" after an answer. Explaining a strategy is part of the Grade 2 standards (2.NBT.B.9).</li>
      <li>Short and often works better than one long session. A round takes a few minutes.</li>
    </ul>

    <h2>Privacy</h2>
    <p>Stars and levels are saved in this browser on this device. Nothing is sent to a server, and there is no sign-in. The page loads two fonts from Google Fonts. To reset progress, clear this site's data in your browser.</p>

    <p><a class="btn" href="#/">Back to the games</a></p>
  </article>`;
}

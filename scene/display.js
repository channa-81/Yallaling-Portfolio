// Each technology changes the editor on the laptop. The examples illustrate
// one small service and are independent of the linked repositories.
export const tools = ['Java', 'Spring Boot', 'AWS', 'Docker']
export const examples = [
  ['JobService.java', [
    '@Service',
    'public class JobService {',
    '  @Autowired JobRepository jobs;',
    '',
    '  public List<Job> search(String title) {',
    '    return jobs.findByTitle(title);',
    '  }',
    '}'
  ], 'mvn test', 'BUILD SUCCESS'],
  ['JobController.java', [
    '@RestController',
    'public class JobController {',
    '  @Autowired JobRepository jobs;',
    '  @GetMapping("/jobs")',
    '  public List<Job> list() {',
    '    return jobs.findAll();',
    '  }',
    '}'
  ], 'curl -i localhost:8080/jobs', '200 OK'],
  ['storage.tf', [
    'resource "aws_s3_bucket" "files" {',
    '  bucket_prefix = "job-files-"',
    '',
    '  tags = {',
    '    Application = "Job Portal"',
    '    Environment = "Dev"',
    '  }',
    '}'
  ], 'terraform validate', 'Configuration is valid.'],
  ['Dockerfile', [
    'FROM eclipse-temurin:21-jre',
    '',
    'WORKDIR /app',
    'COPY target/jobs.jar app.jar',
    '',
    'EXPOSE 8080',
    '',
    'ENTRYPOINT ["java", "-jar", "app.jar"]'
  ], 'docker build -t jobs .', 'Image built']
]
export function* highlight(line) {
  const white = '#ede6ff', cyan = '#65ebff', gold = '#ffce77', pink = '#ff80da'
  const tokens = line.match(/"[^"]*"|@?\w+|./g) || []
  for(const t of tokens) {
    let color = white
    if (/^(public|private|final|class|return|resource|FROM|WORKDIR|EXPOSE|ENTRYPOINT|COPY)$/.test(t)) color = pink
    else if (/^[@"]|^[{}]$/.test(t)) color = gold
    else if (/^[A-Z]|^\d+$/.test(t)) color = cyan
    else if (/^(search|list|findByTitle|findAll)$/.test(t)) color = '#a7ffac'
    yield [t,color]
  }
}

export function editor(c, index) {
  const [file, code, cmd, output] = examples[index]
  const white = '#ede6ff', gray = '#877ea9', cyan = '#65ebff'
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const text = (s, x, y, color, size = 36) => {
    c.fillStyle = color
    c.font = 'bold ' + size + 'px Consolas, monospace'
    c.fillText(s, x, y)
    return c.measureText(s).width
  }
  const bg = c.createLinearGradient(0, 0, 1200, 1000)
  bg.addColorStop(0, '#251b4b')
  bg.addColorStop(.6, '#110e28')
  bg.addColorStop(1, '#201846')
  rect(0, 0, 1440, 900, bg)
  rect(0, 0, 1440, 94, '#312757')
  ;['#ff7698','#ffcd67','#71efaf'].forEach((color,i) => {
    c.beginPath()
    c.arc(44 + i*42, 47, 13, 0, Math.PI*2)
    c.fillStyle = color
    c.fill()
  })
  rect(185, 0, 465, 94, '#1a1631')
  rect(185, 0, 465, 5, '#b593ff')
  text(file, 220, 58, white, 32)
  text('×', 590, 59, gray)
  text('···', 1335, 57, white, 41)
  rect(95, 94, 2, 550, '#3b325f')
  rect(98, 343, 1342, 62, '#8475f01c')
  code.forEach((line, i) => {
    const y = 161 + i*60
    text(String(i+1), 43, y, gray, 32)
    let x = 130
    for (const [t,color] of highlight(line)) {
      x += text(t, x, y, color, 46)
    }
  })
  rect(0, 624, 1440, 3, '#584686')
  text('TERMINAL', 49, 679, white, 30)
  rect(49, 694, 137, 4, '#b89aff')
  text('❯', 49, 757, cyan)
  text(cmd, 99, 757, white)
  text('✓ ' + output, 49, 813, '#74ffc7')
  rect(0, 849, 1440, 51, '#7548dc')
  text('⑂ main', 38, 885, white, 30)
  text('UTF-8     ' + tools[index], 1080, 885, white, 28)
}

export function keyboard(c) {
  const gradient = c.createLinearGradient(0, 0, 1800, 500)
  ;['#7957ff','#ce8aff','#6142ff','#63d9ff'].forEach((color,i) => gradient.addColorStop(i/3,color))
  c.fillStyle = '#100b21'
  c.fillRect(0, 0, 1800, 720)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 44px Consolas, monospace'
  const rows = [
    'ESC 1 2 3 4 5 6 7 8 9 0 - = ←',
    '⇥ Q W E R T Y U I O P [ ] \\',
    '⇪ A S D F G H J K L ; \' ↵',
    '⇧ Z X C V B N M , . / ⇧',
    'fn ⌃ ⌥ ⌘ _ ⌘ ⌥ ◀ ▲ ▶'
  ]
  rows.forEach((row,r) => {
    const letters = row.split(' ')
    const weights = letters.map((letter,i) => {
      if (letter === '_') return 5.5
      if (letter === '⇧') return 2.3
      if (letter === '↵') return 2
      if (i === 0 && r !== 4 || letter === '←') return 1.5
      return 1
    })
    const unit = 1780 / weights.reduce((a,b) => a+b)
    let x = 10
    letters.forEach((letter, i) => {
      const w = unit * weights[i]
      const y = r*141 + 77
      c.shadowColor = '#8454ff'
      c.shadowBlur = 28
      c.fillStyle = gradient
      c.beginPath()
      c.roundRect(x+3, y-65, w-6, 130, 17)
      c.fill()
      c.shadowBlur = 0
      c.fillStyle = '#1d1936'
      c.beginPath()
      c.roundRect(x+11, y-55, w-22, 110, 15)
      c.fill()
      c.fillStyle = '#edddff'
      if(letter !== '_') c.fillText(letter, x+w/2, y, w-36)
      x += w
    })
  })
}

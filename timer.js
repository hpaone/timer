
const btn = document.getElementsByTagName('button')[0]

const hours = document.getElementById('hours');
const minutes = document.getElementById('minutes');
const seconds = document.getElementById('seconds');

hours.value = '00'
minutes.value = '00'
seconds.value = '00'

let timer = {h: '00', m: '00', s: '00'}
let lastTimer = timer;
let timeoutIds = { alarm: null, blinker: null, timer: null }

const Fsharp = 1480
const rest = 0
const notes = [
    {freq: Fsharp, time: 0.5},
    {freq: rest, time: 0.1},
    {freq: Fsharp, time: 0.5},
]

function playAlarm()
{
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const unmute = () => gain.gain.setTargetAtTime(1, time, 0.015)
    const mute = () => gain.gain.setTargetAtTime(0, time, 0.015)

    osc.type = 'sine'
    osc.connect(gain)
    gain.connect(ctx.destination)

    let time = ctx.currentTime
    unmute()
    osc.start()
    for (let n of notes) {
	if (!n.freq) {
	    mute()
	}
	else {
	    unmute()
	    osc.frequency.setValueAtTime(n.freq, time)
	}
	time += n.time
    }
    mute()
}

function readTimer()
{
    return {
	h: parseInt(hours.value),
	m: parseInt(minutes.value),
	s: parseInt(seconds.value)
    }
}

// Repeatedly called until the timer runs out
function updateTimer(t)
{
    if (timer.s > 0)
	timer.s--
    else if (timer.m > 0) {
	timer.m--
	timer.s = 59
    } else if (timer.h > 0) {
	timer.h--
	timer.m = 59
    } else {
	btn.textContent = 'Done!'
	timeoutIds.blinker = setInterval(() => {
	    for (const I of [hours, minutes, seconds])
		I.value = (I.value == '00') ? '' : '00'
	}, 500)
	playAlarm()
	timeoutIds.alarm = setInterval(playAlarm, 5000)
	return
    }
    hours.value = timer.h.toString().padStart(2, '0')
    minutes.value = timer.m.toString().padStart(2, '0')
    seconds.value = timer.s.toString().padStart(2, '0')
    timeoutIds.timer = setTimeout(updateTimer, 1000, t)
}

function setTimer(T)
{
    console.log(T)
    hours.value = T.h.toString().padStart(2, '0')
    minutes.value = T.m.toString().padStart(2, '0')
    seconds.value = T.s.toString().padStart(2, '0')
}

function startTimer(ev)
{
    const inputs = [hours, minutes, seconds]
    if (btn.textContent == 'Start!') {
	timer = readTimer()
	lastTimer = structuredClone(timer);
	timeoutIds.timer = setTimeout(updateTimer(), 1000, timer)
	inputs.forEach(e => e.disabled = true)
	btn.textContent = 'Stop'
	if (timer.h == 0 && timer.m == 0 && timer.s == 0)
	    btn.textContent = 'Done!'
    } else {
	Object.keys(timeoutIds).forEach(k => clearTimeout(timeoutIds[k]))
	inputs.forEach(e => e.disabled = false)
	setTimer(lastTimer)
	btn.textContent = 'Start!'
    }
}

function isdigit(c)
{
    return ['0', '1', '2', '3',
	    '4', '5', '6', '7',
	    '8', '9'].includes(c)
}

function inputOnClick(ev)
{
    ev.preventDefault()
    const input = ev.target
    input.setSelectionRange(input.value.length, input.value.length)
}

function inputOnKeyDown(ev)
{
    ev.preventDefault()
    const input = ev.target
    if (input.tagName != 'INPUT') {
	console.error("inputOnKeyDown: event didn't come from an input element")
	return
    } else if (!isdigit(ev.key)) {
	if (ev.key == 'Backspace') {
	    if (input.value[1] != '0')
		input.value = input.value[0] + '0'
	    else
		input.value = '00'
	}
	return
    }

    if (input.value == '59' || input.value == '23')
	input.value = input.value[0] + ev.key
    else
	input.value = input.value[1] + ev.key

    const n = parseInt(input.value)
    if (['seconds', 'minutes'].includes(input.id) && n > 59)
	input.value = '59'
    else if (input.id == 'hours' && n > 23)
	input.value = '23'
}

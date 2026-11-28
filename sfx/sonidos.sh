#!/bin/bash
# Regenera los efectos de sonido de public/sfx/ (sintetizados con ffmpeg: sin derechos de autor).
set -e
D="$(dirname "$0")/../public/sfx"; mkdir -p "$D"; cd "$D"; A="-loglevel error -y"
ffmpeg $A -f lavfi -i "aevalsrc='0.9*sin(2*PI*(900-6000*t)*t)*exp(-38*t)':s=48000:d=0.12" pop.wav
ffmpeg $A -f lavfi -i "anoisesrc=d=0.45:c=pink:a=0.9" -af "highpass=f=400,lowpass=f=3500,volume='sin(PI*t/0.45)^2':eval=frame,afade=t=out:st=0.35:d=0.1" whoosh.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.35*(sin(2*PI*1760*t)+0.6*sin(2*PI*2637*t)+0.4*sin(2*PI*3520*t))*exp(-6*t)':s=48000:d=0.8" ding.wav
ffmpeg $A -f lavfi -i "anoisesrc=d=0.03:c=white:a=0.8" -af "highpass=f=2000,afade=t=out:st=0.005:d=0.025" tecla.wav
ffmpeg $A -f lavfi -i "anoisesrc=d=0.16:c=white:a=0.9" -af "highpass=f=1200,volume='if(lt(t,0.02),1,if(between(t,0.08,0.11),0.8,0))':eval=frame" camara.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.95*sin(2*PI*(110-140*t)*t)*exp(-7*t)':s=48000:d=0.7" golpe.wav
ffmpeg $A -f lavfi -i "anoisesrc=d=0.5:c=brown:a=0.8" -af "bandpass=f=2500:w=1800,volume='0.6+0.4*sin(2*PI*14*t)':eval=frame,afade=t=in:d=0.05,afade=t=out:st=0.4:d=0.1" plumon.wav
ffmpeg $A -f lavfi -i "anoisesrc=d=0.5:c=white:a=0.9" -af "bandpass=f=1200:w=900,vibrato=f=7:d=0.9,volume='0.9*(1-t/0.5)':eval=frame,afade=t=in:d=0.01" _sa.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.6*sin(2*PI*(300+500*sin(2*PI*3*t))*t)*exp(-3*t)':s=48000:d=0.5" _sb.wav
ffmpeg $A -i _sa.wav -i _sb.wav -filter_complex "amix=inputs=2:normalize=0" scratch.wav; rm -f _sa.wav _sb.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.35*(if(lt(t,0.32),1,0)*sin(2*PI*311*t)+if(between(t,0.34,0.66),1,0)*sin(2*PI*294*t)+if(between(t,0.68,1.0),1,0)*sin(2*PI*277*t)+if(gt(t,1.02),1,0)*sin(2*PI*(262+6*sin(2*PI*6*t))*t)*exp(-1.1*(t-1.02)))':s=48000:d=1.9" -af "aeval='val(0)+0.4*val(0)*val(0)*val(0)',lowpass=f=1400,afade=t=out:st=1.6:d=0.3" trombon.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.5*(sin(2*PI*2093*t)+sin(2*PI*3136*t))*exp(-5*t)*if(gt(t,0.08),1,0)+if(lt(t,0.02),0.8*(random(0)*2-1),0)':s=48000:d=0.9" kaching.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.8*sin(2*PI*if(lt(mod(t,0.3),0.15),2600,1900)*t)*exp(-120*mod(t,0.15))':s=48000:d=0.9" tictac.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.35*sin(2*PI*1500*t)*(0.5+0.5*sin(2*PI*28*t))*if(lt(t,0.7),1,exp(-10*(t-0.7)))':s=48000:d=0.9" alarma.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.4*(sin(2*PI*1319*t)+0.5*sin(2*PI*2638*t))*exp(-3*t)+if(gt(t,0.35),0.4*(sin(2*PI*1047*(t-0.35))+0.5*sin(2*PI*2094*(t-0.35)))*exp(-3*(t-0.35)),0)':s=48000:d=1.4" campanas.wav
ARPA=$(python3 -c "n=[523,659,784,1047,1319,1568,2093];print('0.18*('+'+'.join(f'if(gt(t,{i*0.07:.2f}),sin(2*PI*{f}*(t-{i*0.07:.2f}))*exp(-4*(t-{i*0.07:.2f})),0)' for i,f in enumerate(n))+')')")
ffmpeg $A -f lavfi -i "aevalsrc='$ARPA':s=48000:d=1.4" arpa.wav
ffmpeg $A -f lavfi -i "anoisesrc=d=0.6:c=pink:a=0.9" -af "volume='0.9*sin(PI*t/0.6)*(0.6+0.4*sin(2*PI*22*t))':eval=frame,lowpass=f=1800,highpass=f=300" sorbo.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.6*sin(2*PI*(220+180*exp(-6*t)*sin(2*PI*14*t))*t)*exp(-4*t)':s=48000:d=0.6" boing.wav
# corte de cuchillo (Yamamoto) y tambor taiko
ffmpeg $A -f lavfi -i "anoisesrc=d=0.35:c=white:a=0.9" -af "highpass=f='3000',bandpass=f=6000:w=5000,volume='if(lt(t,0.05),t/0.05,exp(-14*(t-0.05)))':eval=frame" corte.wav
ffmpeg $A -f lavfi -i "aevalsrc='0.95*sin(2*PI*(70+90*exp(-25*t))*t)*exp(-5*t)+0.25*(random(0)*2-1)*exp(-60*t)':s=48000:d=0.9" -af "lowpass=f=900" taiko.wav
ls

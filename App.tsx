import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, ImageBackground, Pressable, ScrollView, StatusBar,
  StyleSheet, Text, View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Home, Dumbbell, ChartNoAxesCombined, UserRound, Play, Clock, Flame,
  ChevronRight, Check, X, Pause, RotateCcw, Salad, CalendarDays, Trophy,
  ArrowUpRight, Heart, Plus, Sparkles
} from 'lucide-react-native';

type Tab = 'Home' | 'Workouts' | 'Habits' | 'Profile';
type Workout = { id: string; title: string; focus: string; duration: string; level: string; color: string; image: string; exercises: string[] };
const workouts: Workout[] = [
  { id:'lower', title:'Lower body burn', focus:'GLUTES · QUADS · CALVES', duration:'20 min', level:'Beginner', color:'#C6F45B', image:'https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=900', exercises:['Bodyweight squats','Reverse lunges','Glute bridges','Calf raises','Wall sit'] },
  { id:'upper', title:'Upper body strength', focus:'CHEST · BACK · ARMS', duration:'18 min', level:'Beginner', color:'#D7B7FF', image:'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=900', exercises:['Wall push-ups','Knee push-ups','Arm circles','Plank shoulder taps','Superman hold'] },
  { id:'core', title:'Core control', focus:'ABS · OBLIQUES', duration:'15 min', level:'Intermediate', color:'#FFB7D7', image:'https://images.unsplash.com/photo-1566241142559-40e1dab266c6?w=900', exercises:['Dead bug','Bicycle crunches','Mountain climbers','Reverse crunches','Forearm plank'] },
  { id:'full', title:'Full body express', focus:'FULL BODY · CARDIO', duration:'25 min', level:'Beginner', color:'#B8E8FF', image:'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900', exercises:['Jumping jacks','Squats','Incline push-ups','High knees','Plank'] }
];
const habits = ['Move for 20 minutes','Drink 8 glasses of water','Eat a balanced meal','Stretch for 5 minutes'];
const nutrition = [
  { name:'Breakfast', time:'7:00 – 9:00 AM', meal:'Oats, banana & curd', note:'A simple mix of fibre and protein', emoji:'🥣' },
  { name:'Lunch', time:'12:00 – 2:00 PM', meal:'Rice, dal & vegetables', note:'Add a protein source you enjoy', emoji:'🥗' },
  { name:'Snack', time:'4:00 – 5:00 PM', meal:'Fruit & handful of nuts', note:'Keep it satisfying and simple', emoji:'🍎' },
  { name:'Dinner', time:'7:00 – 9:00 PM', meal:'Chapati, paneer or beans', note:'A balanced, comfortable portion', emoji:'🍲' }
];
const todayKey = new Date().toISOString().slice(0,10);

function Pill({ children, color='#B9F34A' }: { children: React.ReactNode; color?: string }) {
  return <View style={[styles.pill,{backgroundColor:color+'22'}]}><Text style={[styles.pillText,{color}]}>{children}</Text></View>;
}
function SectionTitle({ title, action, onPress }: { title:string; action?:string; onPress?:()=>void }) {
  return <View style={styles.sectionHead}><Text style={styles.sectionTitle}>{title}</Text>{action ? <Pressable onPress={onPress} style={styles.inlineAction}><Text style={styles.actionText}>{action}</Text><ChevronRight size={15} color="#B9F34A"/></Pressable> : null}</View>;
}
function WorkoutCard({ item, onPress, compact=false }: { item:Workout; onPress:()=>void; compact?:boolean }) {
  return <Pressable onPress={onPress} style={[styles.workoutCard,compact&&styles.workoutCompact]}>
    <ImageBackground source={{uri:item.image}} style={styles.workoutImage} imageStyle={styles.imageRadius}>
      <View style={styles.imageShade}/>
      <View style={styles.cardTop}><Pill color={item.color}>{item.level}</Pill><View style={styles.playBubble}><Play size={14} color="#111" fill="#111"/></View></View>
      <View style={styles.cardBottom}><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardMeta}>{item.focus}</Text><View style={styles.durationRow}><Clock size={13} color="#E7E9E4"/><Text style={styles.durationText}>{item.duration}  ·  {item.exercises.length} moves</Text></View></View>
    </ImageBackground>
  </Pressable>;
}

export default function App() {
  const [tab,setTab] = useState<Tab>('Home');
  const [selected,setSelected] = useState<Workout|null>(null);
  const [exerciseIndex,setExerciseIndex] = useState(0);
  const [seconds,setSeconds] = useState(30);
  const [running,setRunning] = useState(false);
  const [completed,setCompleted] = useState<string[]>([]);
  const [doneHabits,setDoneHabits] = useState<string[]>([]);
  const [loading,setLoading] = useState(true);
  const [workoutCount,setWorkoutCount] = useState(0);
  const [filter,setFilter] = useState('All');

  useEffect(()=>{ (async()=>{
    try {
      const raw = await AsyncStorage.getItem('workout-progress-v1');
      if(raw){ const saved=JSON.parse(raw); setCompleted(saved.completed||[]); setDoneHabits(saved.habitsDate===todayKey?(saved.habits||[]):[]); setWorkoutCount(saved.workoutCount||0); }
    } catch(e) { console.warn('Could not load saved progress',e); }
    finally { setLoading(false); }
  })(); },[]);
  useEffect(()=>{ if(!loading) AsyncStorage.setItem('workout-progress-v1',JSON.stringify({completed,habits:doneHabits,habitsDate:todayKey,workoutCount})).catch(e=>console.warn('Could not save progress',e)); },[completed,doneHabits,workoutCount,loading]);
  useEffect(()=>{ if(!running) return; const timer=setInterval(()=>setSeconds(s=>{ if(s<=1){setRunning(false);return 0;} return s-1;}),1000); return ()=>clearInterval(timer); },[running]);

  const startWorkout=(item:Workout)=>{setSelected(item);setExerciseIndex(0);setSeconds(30);setRunning(false);};
  const finishWorkout=()=>{ if(selected&&!completed.includes(todayKey+':'+selected.id)){setCompleted(v=>[...v,todayKey+':'+selected.id]);setWorkoutCount(v=>v+1);} setSelected(null);setRunning(false); };
  const nextExercise=()=>{ if(!selected)return; if(exerciseIndex>=selected.exercises.length-1){finishWorkout();return;} setExerciseIndex(v=>v+1);setSeconds(30);setRunning(false); };
  const toggleHabit=(habit:string)=>setDoneHabits(v=>v.includes(habit)?v.filter(x=>x!==habit):[...v,habit]);
  const todayDone=completed.filter(x=>x.startsWith(todayKey)).length;
  const visibleWorkouts=useMemo(()=>filter==='All'?workouts:workouts.filter(w=>w.focus.toLowerCase().includes(filter.toLowerCase())),[filter]);

  const header=()=> <View style={styles.header}><View><Text style={styles.eyebrow}>TUESDAY, YOUR RESET DAY</Text><Text style={styles.greeting}>Let's get moving <Text style={{color:'#B9F34A'}}>↗</Text></Text></View><View style={styles.avatar}><Text style={styles.avatarText}>V</Text></View></View>;
  const home=()=> <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
    {header()}
    <View style={styles.hero}>
      <View style={styles.heroGlow}/>
      <View style={{flex:1}}>
        <Pill>YOUR DAILY PLAN</Pill>
        <Text style={styles.heroTitle}>Small steps.{ '\n' }Stronger you.</Text>
        <Text style={styles.heroSub}>A little progress every day adds up.</Text>
        <Pressable style={styles.primaryButton} onPress={()=>startWorkout(workouts[0])}><Play size={15} color="#101110" fill="#101110"/><Text style={styles.primaryButtonText}>START WORKOUT</Text></Pressable>
      </View>
      <View style={styles.heroStat}><Flame size={22} color="#B9F34A"/><Text style={styles.heroStatNum}>{todayDone*20}</Text><Text style={styles.heroStatLabel}>KCAL*</Text></View>
    </View>
    <View style={styles.statsRow}>
      <View style={styles.statCard}><View style={styles.statIcon}><Flame size={17} color="#FFB36A"/></View><Text style={styles.statNum}>{workoutCount}</Text><Text style={styles.statLabel}>WORKOUTS DONE</Text></View>
      <View style={styles.statCard}><View style={styles.statIcon}><CalendarDays size={17} color="#C9A8FF"/></View><Text style={styles.statNum}>{doneHabits.length}/{habits.length}</Text><Text style={styles.statLabel}>TODAY'S HABITS</Text></View>
      <View style={styles.statCard}><View style={styles.statIcon}><Trophy size={17} color="#B9F34A"/></View><Text style={styles.statNum}>{Math.min(workoutCount*5,100)}%</Text><Text style={styles.statLabel}>GOAL PROGRESS</Text></View>
    </View>
    <SectionTitle title="Your workout plan" action="See all" onPress={()=>setTab('Workouts')}/>
    <WorkoutCard item={workouts[0]} onPress={()=>startWorkout(workouts[0])}/>
    <View style={styles.twoCards}><Pressable style={styles.miniFeature} onPress={()=>setTab('Habits')}><View style={[styles.featureIcon,{backgroundColor:'#C9A8FF22'}]}><ChartNoAxesCombined color="#C9A8FF" size={20}/></View><Text style={styles.featureTitle}>Build habits</Text><Text style={styles.featureSub}>Tiny wins, daily</Text></Pressable><Pressable style={styles.miniFeature} onPress={()=>setTab('Workouts')}><View style={[styles.featureIcon,{backgroundColor:'#B9F34A22'}]}><Dumbbell color="#B9F34A" size={20}/></View><Text style={styles.featureTitle}>Bodyweight only</Text><Text style={styles.featureSub}>No equipment needed</Text></Pressable></View>
    <SectionTitle title="Explore more" action="All workouts" onPress={()=>setTab('Workouts')}/>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:12,paddingBottom:12}}>{workouts.slice(1).map(w=><View key={w.id} style={{width:270}}><WorkoutCard item={w} onPress={()=>startWorkout(w)} compact/></View>)}</ScrollView>
    <Text style={styles.disclaimer}>*Calorie figures are illustrative estimates, not measured results.</Text>
  </ScrollView>;

  const workoutLibrary=()=> <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
    <Text style={styles.eyebrow}>MOVE AT YOUR PACE</Text><Text style={styles.pageTitle}>Find your workout.</Text><Text style={styles.pageSub}>Simple, equipment-free sessions for wherever you are.</Text>
    <View style={styles.filterRow}>{['All','Lower','Upper','Core','Full'].map(f=><Pressable key={f} onPress={()=>setFilter(f)} style={[styles.filterChip,filter===f&&styles.filterActive]}><Text style={[styles.filterText,filter===f&&styles.filterTextActive]}>{f}</Text></Pressable>)}</View>
    {visibleWorkouts.map(w=><WorkoutCard key={w.id} item={w} onPress={()=>startWorkout(w)}/>)}
    <SectionTitle title="Calisthenics starter path"/>
    <View style={styles.skillCard}><Pill color="#D7B7FF">BODY CONTROL</Pill><Text style={styles.skillTitle}>Build your foundation</Text><Text style={styles.skillSub}>Start with controlled movement, then build toward harder skills.</Text><View style={styles.skillSteps}>{[['01','Incline push-up'],['02','Assisted squat'],['03','Hollow body hold']].map(([n,t])=><View key={n} style={styles.skillStep}><Text style={styles.stepNumber}>{n}</Text><Text style={styles.stepName}>{t}</Text><ChevronRight color="#81867C" size={17}/></View>)}</View></View>
  </ScrollView>;

  const habitScreen=()=> <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
    <Text style={styles.eyebrow}>CONSISTENCY OVER PERFECTION</Text><Text style={styles.pageTitle}>Your daily habits.</Text><Text style={styles.pageSub}>Tick off the small things that help you feel your best.</Text>
    <View style={styles.habitProgress}><View style={styles.progressTop}><Text style={styles.progressTitle}>TODAY'S PROGRESS</Text><Text style={styles.progressPercent}>{Math.round(doneHabits.length/habits.length*100)}%</Text></View><View style={styles.progressTrack}><View style={[styles.progressFill,{width:(doneHabits.length/habits.length*100)+'%'}]}/></View><Text style={styles.progressCaption}>{doneHabits.length===habits.length?'All done. Take a moment to be proud.':(habits.length-doneHabits.length)+' habits left for today'}</Text></View>
    {habits.map((h,i)=><Pressable key={h} onPress={()=>toggleHabit(h)} style={styles.habitRow}><View style={[styles.habitCheck,doneHabits.includes(h)&&styles.habitChecked]}>{doneHabits.includes(h)?<Check color="#101110" size={18}/>:<Text style={styles.habitIndex}>0{i+1}</Text>}</View><View style={{flex:1}}><Text style={[styles.habitName,doneHabits.includes(h)&&styles.habitDone]}>{h}</Text><Text style={styles.habitHint}>{['A short session counts','Keep a bottle nearby','Aim for variety and balance','Give your body a reset'][i]}</Text></View><Plus color="#70766D" size={18}/></Pressable>)}
    <View style={styles.milestoneCard}><Trophy color="#B9F34A" size={24}/><Text style={styles.milestoneTitle}>Next milestone</Text><Text style={styles.milestoneSub}>Complete all 4 habits for 7 days to build your first weekly streak.</Text><View style={styles.milestoneDots}>{[0,1,2,3,4,5,6].map(n=><View key={n} style={[styles.milestoneDot,n===0&&doneHabits.length===4&&styles.milestoneDotOn]}/>)}</View></View>
  </ScrollView>;

  const profile=()=> <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
    <Text style={styles.eyebrow}>YOUR FITNESS SPACE</Text><Text style={styles.pageTitle}>Your profile.</Text>
    <View style={styles.profileCard}><View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>V</Text></View><Text style={styles.profileName}>Your fitness journey</Text><Text style={styles.profileSub}>Beginner · Bodyweight training</Text><Pill>KEEP SHOWING UP</Pill></View>
    <SectionTitle title="Your activity"/>
    <View style={styles.activityGrid}><View style={styles.activityBox}><Text style={styles.activityNum}>{workoutCount}</Text><Text style={styles.activityLabel}>TOTAL WORKOUTS</Text></View><View style={styles.activityBox}><Text style={styles.activityNum}>{completed.length}</Text><Text style={styles.activityLabel}>SESSIONS LOGGED</Text></View></View>
    <SectionTitle title="Nutrition guide" action="View plan" onPress={()=>setTab('Workouts')}/>
    <View style={styles.nutritionCard}><Salad color="#B9F34A" size={22}/><Text style={styles.nutritionTitle}>Eat well, feel good.</Text><Text style={styles.nutritionSub}>A balanced plate, enough water and regular meals are a good place to start.</Text><Pressable onPress={()=>setTab('Workouts')} style={styles.textLink}><Text style={styles.actionText}>Explore meal ideas</Text><ArrowUpRight size={15} color="#B9F34A"/></Pressable></View>
    <Text style={styles.disclaimer}>Workout is a general fitness companion. Adjust activity and food choices to your needs. For medical or dietary conditions, consult a qualified professional.</Text>
  </ScrollView>;

  const player=()=> selected ? <View style={styles.playerScreen}>
    <View style={styles.playerHeader}><Pressable onPress={()=>setSelected(null)} style={styles.closeButton}><X color="#F5F6F1" size={22}/></Pressable><Text style={styles.playerEyebrow}>WORKOUT IN PROGRESS</Text><View style={{width:42}}/></View>
    <View style={styles.playerProgress}><View style={[styles.playerProgressFill,{width:((exerciseIndex+1)/selected.exercises.length*100)+'%'}]}/></View>
    <View style={styles.playerBody}><Pill>{selected.title.toUpperCase()}</Pill><Text style={styles.playerCount}>EXERCISE {exerciseIndex+1} / {selected.exercises.length}</Text><Text style={styles.playerExercise}>{selected.exercises[exerciseIndex]}</Text>
      <View style={styles.exerciseVisual}><View style={styles.exerciseCircle}><Dumbbell color="#B9F34A" size={62}/></View><Text style={styles.visualCaption}>CONTROL YOUR MOVEMENT</Text></View>
      <Text style={styles.timerLabel}>SESSION TIMER</Text><Text style={styles.timer}>{'00:'+String(seconds).padStart(2,'0')}</Text><Text style={styles.timerHint}>Take your time. Focus on good form.</Text>
      <View style={styles.playerControls}><Pressable style={styles.secondaryControl} onPress={()=>{setSeconds(30);setRunning(false);}}><RotateCcw color="#E5E9DF" size={20}/></Pressable><Pressable style={styles.mainControl} onPress={()=>{if(seconds===0){setSeconds(30);setRunning(true);}else setRunning(v=>!v);}}>{running?<Pause color="#111" fill="#111" size={23}/>:<Play color="#111" fill="#111" size={23}/>}</Pressable><Pressable style={styles.secondaryControl} onPress={nextExercise}><ChevronRight color="#E5E9DF" size={22}/></Pressable></View>
      <Pressable style={styles.skipButton} onPress={nextExercise}><Text style={styles.skipText}>{exerciseIndex===selected.exercises.length-1?'FINISH WORKOUT':'NEXT EXERCISE'}</Text><ChevronRight color="#B9F34A" size={16}/></Pressable>
    </View>
  </View>:null;

  const renderTab=()=>tab==='Home'?home():tab==='Workouts'?workoutLibrary():tab==='Habits'?habitScreen():profile();
  if(loading) return <SafeAreaView style={styles.safe}><StatusBar barStyle="light-content"/><View style={styles.loading}><ActivityIndicator color="#B9F34A"/><Text style={styles.loadingText}>Getting your workout ready...</Text></View></SafeAreaView>;
  return <SafeAreaView style={styles.safe} edges={['top','left','right']}>
    <StatusBar barStyle="light-content" backgroundColor="#101110"/>
    {selected?player():<>{renderTab()}<View style={styles.bottomNav}>{([{name:'Home',icon:Home},{name:'Workouts',icon:Dumbbell},{name:'Habits',icon:ChartNoAxesCombined},{name:'Profile',icon:UserRound}] as const).map(({name,icon:Icon})=><Pressable key={name} onPress={()=>setTab(name)} style={styles.navItem}><Icon size={21} color={tab===name?'#B9F34A':'#777D73'} strokeWidth={tab===name?2.5:1.8}/><Text style={[styles.navLabel,tab===name&&styles.navLabelActive]}>{name}</Text></Pressable>)}</View></>}
  </SafeAreaView>;
}

const styles=StyleSheet.create({
  safe:{flex:1,backgroundColor:'#101110'},content:{paddingHorizontal:20,paddingTop:18,paddingBottom:34},
  loading:{flex:1,alignItems:'center',justifyContent:'center',gap:12},loadingText:{color:'#A3A99F',fontSize:13},
  header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:22},eyebrow:{fontSize:10,fontWeight:'800',letterSpacing:1.7,color:'#858C80'},greeting:{fontSize:26,fontWeight:'900',color:'#F5F6F1',marginTop:6,letterSpacing:-.8},avatar:{width:43,height:43,borderRadius:16,backgroundColor:'#B9F34A',alignItems:'center',justifyContent:'center'},avatarText:{fontSize:19,fontWeight:'900',color:'#101110'},
  hero:{minHeight:205,backgroundColor:'#252A21',borderRadius:25,padding:20,flexDirection:'row',overflow:'hidden',marginBottom:15},heroGlow:{position:'absolute',width:200,height:200,borderRadius:100,backgroundColor:'#B9F34A',opacity:.08,right:-65,top:-65},pill:{alignSelf:'flex-start',borderRadius:30,paddingHorizontal:10,paddingVertical:6,backgroundColor:'#B9F4A522'},pillText:{fontSize:9,fontWeight:'900',letterSpacing:1.1},heroTitle:{fontSize:30,lineHeight:33,fontWeight:'900',color:'#F6F7F2',marginTop:13,letterSpacing:-1},heroSub:{fontSize:11,color:'#AEB5A8',marginTop:8},primaryButton:{height:42,paddingHorizontal:15,borderRadius:14,backgroundColor:'#B9F34A',flexDirection:'row',alignItems:'center',gap:8,alignSelf:'flex-start',marginTop:16},primaryButtonText:{fontSize:10,fontWeight:'900',letterSpacing:.8,color:'#101110'},heroStat:{width:74,height:74,borderRadius:22,backgroundColor:'#171A16',alignItems:'center',justifyContent:'center',alignSelf:'center',marginLeft:8},heroStatNum:{fontSize:18,fontWeight:'900',color:'#F5F6F1',marginTop:3},heroStatLabel:{fontSize:8,fontWeight:'800',color:'#899184',letterSpacing:1},
  statsRow:{flexDirection:'row',gap:9,marginBottom:27},statCard:{flex:1,backgroundColor:'#1A1D19',borderRadius:17,padding:12,minHeight:100},statIcon:{width:30,height:30,borderRadius:10,backgroundColor:'#FFFFFF0B',alignItems:'center',justifyContent:'center'},statNum:{fontSize:20,fontWeight:'900',color:'#F5F6F1',marginTop:9},statLabel:{fontSize:8,color:'#838A7F',fontWeight:'800',letterSpacing:.5,marginTop:3},
  sectionHead:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:13,marginTop:4},sectionTitle:{fontSize:17,fontWeight:'900',color:'#F3F5EF',letterSpacing:-.4},inlineAction:{flexDirection:'row',alignItems:'center',gap:1},actionText:{fontSize:11,fontWeight:'800',color:'#B9F34A'},
  workoutCard:{height:205,borderRadius:22,overflow:'hidden',marginBottom:13,backgroundColor:'#252923'},workoutCompact:{height:190,marginBottom:0},workoutImage:{flex:1,justifyContent:'space-between',padding:15},imageRadius:{borderRadius:22},imageShade:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(7,9,7,.48)'},cardTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},playBubble:{width:35,height:35,borderRadius:18,backgroundColor:'#B9F34A',alignItems:'center',justifyContent:'center'},cardBottom:{gap:4},cardTitle:{fontSize:22,fontWeight:'900',color:'#FFF',letterSpacing:-.5},cardMeta:{fontSize:9,fontWeight:'800',color:'#E2E7DE',letterSpacing:1.1},durationRow:{flexDirection:'row',alignItems:'center',gap:5,marginTop:4},durationText:{fontSize:10,color:'#E7E9E4',fontWeight:'700'},
  twoCards:{flexDirection:'row',gap:11,marginTop:3,marginBottom:24},miniFeature:{flex:1,backgroundColor:'#1B1E1A',borderRadius:18,padding:14,minHeight:116},featureIcon:{width:37,height:37,borderRadius:12,alignItems:'center',justifyContent:'center'},featureTitle:{fontSize:13,fontWeight:'900',color:'#F3F5EF',marginTop:10},featureSub:{fontSize:10,color:'#92998E',marginTop:3},disclaimer:{fontSize:10,color:'#72796F',lineHeight:16,marginTop:12},
  pageTitle:{fontSize:29,fontWeight:'900',color:'#F5F6F1',letterSpacing:-1,marginTop:7},pageSub:{fontSize:12,color:'#969D91',lineHeight:18,marginTop:7,marginBottom:21},filterRow:{flexDirection:'row',gap:8,marginBottom:17},filterChip:{paddingHorizontal:15,paddingVertical:9,borderRadius:30,backgroundColor:'#1C201B'},filterActive:{backgroundColor:'#B9F34A'},filterText:{fontSize:11,fontWeight:'800',color:'#A1A89C'},filterTextActive:{color:'#101110'},
  skillCard:{backgroundColor:'#201D27',borderRadius:21,padding:18,marginTop:2},skillTitle:{fontSize:20,fontWeight:'900',color:'#F5F6F1',marginTop:13},skillSub:{fontSize:11,color:'#A5A0AD',lineHeight:17,marginTop:6},skillSteps:{marginTop:15},skillStep:{height:43,flexDirection:'row',alignItems:'center',borderTopWidth:1,borderTopColor:'#FFFFFF12',gap:12},stepNumber:{fontSize:10,fontWeight:'900',color:'#C9A8FF'},stepName:{fontSize:12,fontWeight:'700',color:'#E8E5EC',flex:1},
  habitProgress:{backgroundColor:'#22281E',borderRadius:20,padding:17,marginBottom:15},progressTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},progressTitle:{fontSize:10,fontWeight:'900',letterSpacing:1,color:'#AAB39F'},progressPercent:{fontSize:24,fontWeight:'900',color:'#B9F34A'},progressTrack:{height:8,backgroundColor:'#FFFFFF16',borderRadius:10,overflow:'hidden',marginTop:12},progressFill:{height:8,backgroundColor:'#B9F34A',borderRadius:10},progressCaption:{fontSize:10,color:'#AAB39F',marginTop:9},habitRow:{flexDirection:'row',alignItems:'center',gap:13,paddingVertical:16,borderBottomWidth:1,borderBottomColor:'#FFFFFF12'},habitCheck:{width:39,height:39,borderRadius:14,backgroundColor:'#20241F',alignItems:'center',justifyContent:'center'},habitChecked:{backgroundColor:'#B9F34A'},habitIndex:{fontSize:11,fontWeight:'900',color:'#8B9386'},habitName:{fontSize:13,fontWeight:'800',color:'#F1F3ED'},habitDone:{color:'#8D9688',textDecorationLine:'line-through'},habitHint:{fontSize:10,color:'#7F877B',marginTop:4},milestoneCard:{backgroundColor:'#22281E',borderRadius:20,padding:18,marginTop:23},milestoneTitle:{fontSize:18,fontWeight:'900',color:'#F5F6F1',marginTop:12},milestoneSub:{fontSize:11,color:'#AAB39F',lineHeight:17,marginTop:5},milestoneDots:{flexDirection:'row',gap:8,marginTop:15},milestoneDot:{width:23,height:7,borderRadius:5,backgroundColor:'#FFFFFF20'},milestoneDotOn:{backgroundColor:'#B9F34A'},
  profileCard:{backgroundColor:'#20251D',borderRadius:22,alignItems:'center',padding:22,marginTop:22,marginBottom:25},profileAvatar:{width:67,height:67,borderRadius:23,backgroundColor:'#B9F34A',alignItems:'center',justifyContent:'center'},profileAvatarText:{fontSize:28,fontWeight:'900',color:'#101110'},profileName:{fontSize:19,fontWeight:'900',color:'#F5F6F1',marginTop:12},profileSub:{fontSize:11,color:'#A1A99B',marginTop:5,marginBottom:13},activityGrid:{flexDirection:'row',gap:10,marginBottom:24},activityBox:{flex:1,backgroundColor:'#1B1E1A',borderRadius:17,padding:16},activityNum:{fontSize:26,fontWeight:'900',color:'#B9F34A'},activityLabel:{fontSize:9,fontWeight:'800',letterSpacing:.7,color:'#92998E',marginTop:5},nutritionCard:{backgroundColor:'#20251D',borderRadius:20,padding:18},nutritionTitle:{fontSize:18,fontWeight:'900',color:'#F5F6F1',marginTop:12},nutritionSub:{fontSize:11,color:'#A5ADA0',lineHeight:17,marginTop:6},textLink:{flexDirection:'row',alignItems:'center',gap:5,marginTop:15},
  bottomNav:{height:70,backgroundColor:'#171A16',borderTopWidth:1,borderTopColor:'#FFFFFF0D',flexDirection:'row',justifyContent:'space-around',alignItems:'center',paddingBottom:4},navItem:{alignItems:'center',justifyContent:'center',gap:5,minWidth:58,minHeight:50},navLabel:{fontSize:9,fontWeight:'700',color:'#777D73'},navLabelActive:{color:'#B9F34A'},
  playerScreen:{flex:1,paddingHorizontal:22,paddingTop:10},playerHeader:{height:52,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},closeButton:{width:42,height:42,borderRadius:15,backgroundColor:'#222620',alignItems:'center',justifyContent:'center'},playerEyebrow:{fontSize:10,fontWeight:'900',letterSpacing:1.5,color:'#8D9688'},playerProgress:{height:5,backgroundColor:'#292E27',borderRadius:5,overflow:'hidden',marginTop:15},playerProgressFill:{height:5,backgroundColor:'#B9F34A'},playerBody:{flex:1,alignItems:'center',paddingTop:27},playerCount:{fontSize:10,fontWeight:'900',letterSpacing:1.5,color:'#929A8D',marginTop:22},playerExercise:{fontSize:29,fontWeight:'900',color:'#F5F6F1',textAlign:'center',marginTop:9,letterSpacing:-.8},exerciseVisual:{width:'100%',height:185,backgroundColor:'#1C211A',borderRadius:25,alignItems:'center',justifyContent:'center',marginTop:24},exerciseCircle:{width:115,height:115,borderRadius:58,backgroundColor:'#B9F34A18',borderWidth:1,borderColor:'#B9F34A55',alignItems:'center',justifyContent:'center'},visualCaption:{fontSize:9,fontWeight:'900',letterSpacing:1.4,color:'#899184',marginTop:13},timerLabel:{fontSize:9,fontWeight:'900',letterSpacing:1.5,color:'#929A8D',marginTop:23},timer:{fontSize:52,fontWeight:'900',color:'#F5F6F1',letterSpacing:-2,marginTop:1},timerHint:{fontSize:10,color:'#8D9688',marginTop:1},playerControls:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:22,marginTop:18},secondaryControl:{width:48,height:48,borderRadius:17,backgroundColor:'#252A23',alignItems:'center',justifyContent:'center'},mainControl:{width:65,height:65,borderRadius:23,backgroundColor:'#B9F34A',alignItems:'center',justifyContent:'center'},skipButton:{height:48,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7,marginTop:12,marginBottom:18},skipText:{fontSize:10,fontWeight:'900',letterSpacing:1.1,color:'#B9F34A'}
});
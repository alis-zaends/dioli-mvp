import { describe, it, expect } from 'vitest';
import { canAwardPoints, canAccessDuringFocusLock, sessionSchema } from '@/lib/dioli';
describe('Dioli study rules',()=>{
 it('never awards points before confirmed fulfillment',()=>{ for(const status of ['active','pending','pending_verification','verifying','unfulfilled','insufficient']) expect(canAwardPoints(status,false)).toBe(false); expect(canAwardPoints('fulfilled',false)).toBe(true); });
 it('does not award a verified session twice',()=>{expect(canAwardPoints('fulfilled',true)).toBe(false);});
 it('preserves materials and study tools during focus lock',()=>{for(const feature of ['materials','tasks','methods','timer','evidence'])expect(canAccessDuringFocusLock(feature)).toBe(true);expect(canAccessDuringFocusLock('shop')).toBe(false);});
 it('requires topic and a concrete objective before study',()=>{expect(sessionSchema.safeParse({method:'Pomodoro',topic:'',objective:'',duration:25}).success).toBe(false);expect(sessionSchema.safeParse({method:'Pomodoro',topic:'Física',objective:'Explicar las leyes de Newton',duration:25}).success).toBe(true);});
});

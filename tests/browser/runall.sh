#!/bin/bash
cd /tmp/h8
for t in t50 t49 t48 t47 t46 t45 t44 t43 t42 t41 t40 t39 t38 t37 t36 t35 t34 t33 t32 t31 t30 t25 t29 t28 t26 t27 t24 t22 t23 t21 t20 t19 t18 t17 t16 t14; do
  python3 $t.py > /tmp/h8/out_$t.txt 2>&1
  echo "$t: OK=$(grep -c '^OK' /tmp/h8/out_$t.txt) FALLA=$(grep -c '^FALLA' /tmp/h8/out_$t.txt) Traceback=$(grep -c 'Traceback' /tmp/h8/out_$t.txt) PAGEERR=$(grep -c 'PAGEERR' /tmp/h8/out_$t.txt)" >> /tmp/h8/summary.txt
done
echo DONE >> /tmp/h8/summary.txt

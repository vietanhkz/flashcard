'use strict';

/* ReMind 4.0 Dragon sprite animation metadata.
 * CSS drives the four authored rows; no network, storage or gameplay writes.
 */
(function(root){
  const config=Object.freeze({
    src:'../Sprite%20H%E1%BB%8Fa%20Long%20Th%E1%BA%A7n%20phun%20l%E1%BB%ADa.png',
    columns:4, rows:4,
    states:Object.freeze({
      idle:Object.freeze({row:0,frames:4,loop:true,duration:1100}),
      roar:Object.freeze({row:1,frames:4,loop:false,duration:580}),
      fireBreath:Object.freeze({row:2,frames:4,loop:false,duration:680}),
      recover:Object.freeze({row:3,frames:4,loop:false,duration:900})
    })
  });
  root.ReMindDragonAnimation=config;
})(typeof globalThis!=='undefined'?globalThis:this);

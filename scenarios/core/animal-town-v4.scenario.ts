import { scenario } from '@/scenario';
export default scenario({
 name:'animal-town-v4', seed:1984,
 terrain(t){t.disc(22,23,10,1).disc(29,26,7,1).disc(18,18,6,1);t.water(33,29,37,36);},
 build(b){
 // Main street: cafe, grocery, post office, diner.
 b.house(20,23,{w:2,d:2,color:2});
 b.house(17,23,{color:1}); b.house(17,24,{color:3}); b.house(18,25,{color:5});
 // Creative quarter: AI lab, studio, repair shop.
 b.house(19,18,{w:2,d:1,color:3}); b.house(23,19,{w:2,d:1,color:5}); b.house(25,19,{color:6});
 // Waterfront: outdoor shop and camping garden.
 b.house(26,25,{w:2,d:1,color:4}); b.garden(28,28,29,29);
 // Residential quarter: apartment and cottages.
 b.house(15,20,{floors:2,w:2,color:1}); b.house(17,21,{color:1}); b.house(18,27,{color:6});
 // Historic quarter: station, market and cinema placeholders.
 b.house(23,29,{w:2,color:0}); b.house(20,29,{color:3}); b.house(21,31,{w:2,color:2});
 b.path([19,19],[21,19],[21,21],[23,21],[23,24],[25,24],[25,27],[27,27],[29,27]);
 b.path(16,22,20,22); b.path(18,23,19,23); b.path(19,25,23,25);
 b.path(19,26,19,28); b.path(19,28,25,28); b.path(22,30,24,30);
 b.path(23,20,25,20); b.plaza(24,22,25,23);
 b.garden(16,26,17,26); b.garden(30,24,30,26);
 for(const [x,z] of [[16,17],[17,18],[18,16],[20,16],[22,16],[24,17],[16,24],[20,30],[29,24],[31,27]]) b.put('tree',x!,z!);
 },
 cameras:[{yaw:25,pitch:34,zoom:3.5,target:[23,1,24]}],
 about:'Five compact neighbourhoods; all commercial and historic buildings are provisional house meshes. Bridge and camping equipment pending.'
});

update public.be_games set released=true where slug='cartas-contra-tugas';
create table be_internal.cards_rounds (
 lobby uuid primary key references be_internal.lobbies(id) on delete cascade,
 roster uuid[] not null, phase text not null default 'lobby', packs text[] not null default '{}',
 scores integer[] not null default '{}', hands jsonb not null default '{}', deck text[] not null default '{}', questions text[] not null default '{}',
 all_answers text[] not null default '{}', all_questions text[] not null default '{}',
 round_no int not null default 0, judge int not null default 0, prompt text, entries jsonb not null default '[]', result jsonb, match_id uuid not null default gen_random_uuid()
);
alter table be_internal.cards_rounds enable row level security;
revoke all on be_internal.cards_rounds from public,anon,authenticated;
create function public.be_cards(op text default 'state', payload jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); l be_internal.lobbies; s be_internal.cards_rounds;
 ids uuid[]; names text[]; n int; ix int; p text;
 hand text[]; chosen jsonb; winner int; card text:=payload->>'cardId';
 catalog jsonb:=$catalog${"base":{"prompts":["O verdadeiro motivo para chegar atrasado foi ___.","Portugal devia exportar ___.","A reunião de condomínio acabou por causa de ___.","O segredo de um casamento feliz é ___.","A minha avó não aprova ___.","O novo prato do dia é ___.","O que encontrei no porta-luvas? ___.","A melhor desculpa para faltar ao ginásio: ___.","O próximo feriado celebra ___.","O meu currículo devia incluir ___.","O pior presente de Natal é ___.","A festa acabou quando apareceu ___.","O meu talento secreto é ___.","A solução para o trânsito é ___.","O segredo da seleção nacional é ___.","O meu médico recomendou ___.","O segredo para sobreviver à segunda-feira é ___.","A nova atração turística de Penafiel é ___.","O que levou o árbitro a interromper o jogo? ___.","A minha próxima tatuagem será ___.","O motivo pelo qual fui expulso do grupo foi ___.","O novo patrocinador da seleção é ___.","A pior coisa para ouvir no dentista é ___.","O meu despertador foi substituído por ___.","O que está escondido na arrecadação? ___.","O ingrediente secreto da sopa é ___.","O meu plano de reforma envolve ___.","A festa de aniversário precisava de ___.","O que trouxe o Pai Natal este ano? ___.","A minha maior conquista foi ___.","O novo reality show é sobre ___.","O que arruinou as férias? ___.","A minha entrevista de emprego terminou com ___.","O que nunca falta numa festa portuguesa? ___.","A melhor maneira de impressionar os sogros é ___.","O que o meu cão pensa de mim? ___.","O novo monumento nacional representa ___.","O que apareceu na fotografia de família? ___.","A razão pela qual o elevador avariou foi ___.","O meu próximo negócio vende ___.","O que devia ser proibido nos casamentos? ___.","O que salvou o jantar de Natal? ___.","O meu personal trainer tem medo de ___.","O que encontrei no fundo da mochila? ___.","A pior surpresa num primeiro encontro é ___.","A minha candidatura a presidente promete ___.","O que provocou o silêncio no café? ___.","A nova disciplina escolar ensina ___.","O que o meu chefe chama produtividade? ___.","O que faltava no festival? ___.","O meu vizinho guarda em segredo ___.","O que tornou o almoço inesquecível? ___.","O novo nome da minha banda é ___.","O que devia aparecer na nota de vinte euros? ___.","O meu último pedido seria ___."],"answers":["Um Tupperware sem tampa","O primo informático","Uma francesinha às três da manhã","O último pastel de nata","Uma rotunda com sete saídas","Um orçamento que nunca chega","O senhor do café","Uma multa","O WhatsApp da família","Uma bifana com personalidade","O IRS","Uma reunião que podia ser um email","Um treino de pernas imaginário","O vizinho com um berbequim","Um saco cheio de sacos","Uma chamada da mãe","Um Fiat Uno indestrutível","Uma sesta estratégica","O comando desaparecido","Uma promoção de bacalhau","O tio que discute futebol","Uma cadeira de plástico","Uma torrada caída","Uma obra de dez anos","Um café sem açúcar","Um áudio de sete minutos","Uma promessa eleitoral","O GPS a recalcular","Uma fila para tirar senha","Um fato de treino","Uma dívida de dois euros","Uma sardinha rebelde","Um karaoke desafinado","O último autocarro","Uma selfie no elevador","Um recibo de 2009","Um jantar de curso","Uma caixa de bolachas com linhas","Um bolo congelado","Um guarda-chuva partido","Uma toalha de praia no inverno","Uma discussão sobre pão","Um pombo com atitude","Um pedido de amizade do chefe","Uma garrafa congelada","Um cartão expirado","Um chinelo voador","Uma mesa reservada para ninguém","Um semáforo vermelho","Uma viagem ao IKEA","Uma receita sem medidas","Um influencer de rotundas","Uma máquina de café avariada","Um vizinho que canta fado","Uma encomenda entregue ao lado","Um sofá na varanda","Uma caixa multibanco vazia","Um festival no quintal","Um telemóvel com 1%","Um discurso interminável","Uma camisola falsa","Uma sopa de ontem","Um amigo que nunca paga","Uma foto de 2012","Uma reunião às oito","Uma senha impossível","Um saco de gelo derretido","Um taxista filósofo","Uma dieta que começa segunda","Um assador de castanhas","Uma fila na Segurança Social","Um arroz de pato sem pato","Uma mensagem apagada","Um convite para mudar de casa","Uma máquina de lavar a dançar","Uma sandes de ar","Uma bicicleta sem pedais","Um desconto de um cêntimo","Um alarme às quatro","Uma festa de aldeia","Um cão influencer","Um casamento no Zoom","Uma conta dividida em 17","Um pacote vazio","Uma pizza com ananás","Um motorista de domingo","Uma aula de zumba","Uma caneca com o nome errado","Um casaco emprestado","Um amigo que diz já estou a chegar","Um padre a fazer drift","Uma excursão de reformados perdidos","O orçamento de uma rotunda","Um pastel de nata com ketchup","Uma discussão de condomínio em direto","Um karaoke de música pimba","O recibo de uma bifana","Uma avó a jogar Counter-Strike","Um galo com jet lag","Um fiscal de chinelos","Um bacalhau com carta de condução","Uma motorizada sem escape","O vizinho a cortar relva à meia-noite","Um casamento patrocinado pelo Lidl","Uma fila para entrar noutra fila","Um GPS com sotaque do Norte","Um padre influencer","Um treinador de bancada","Uma máquina de finos portátil","Uma guerra por um lugar à sombra","Um churrasco na varanda do terceiro andar","Um DJ que só passa Quim Barreiros","Um saco de tremoços no cinema","Uma aula de condução no meio da feira","Um fato de treino num casamento","Um café pago em prestações","Um grupo de amigos a discutir o MB Way","Um bacalhau de estimação","Uma calculadora para dividir a conta","Um pastel de nata roubado por uma gaivota","Uma avó com uma conta de memes","Um pedido de casamento no multibanco","Um árbitro com óculos de sol","Um vizinho que coleciona cones","Uma sardinha com complexo de superioridade","Um domingo inteiro no sofá","Uma reunião de emergência sobre croquetes","Um jantar de gala na churrasqueira","Um saco de compras que rasga à porta","Uma fila de carros atrás de um trator","Um telemóvel dentro do arroz","Uma desculpa escrita pelo ChatGPT","Um tio a explicar criptomoedas","Uma viagem de cinco minutos que demora uma hora","Um campeonato de abrir garrafas","Um influencer de cafés","Um cão a guardar uma francesinha","Uma camisola de lã em agosto","Um casamento com mesa dos solteiros","Uma festa com três colunas diferentes","Um pacote de arroz furado","Uma multa por excesso de estilo","Um carro com mais luzes que uma discoteca","Uma torradeira com Bluetooth","Um almoço de família de seis horas","Um orçamento feito num guardanapo","Um autocarro que passa antes da hora","Um anúncio de venda sem preço","Uma máquina de lavar com personalidade","Uma discussão sobre a pronúncia de croissant","Um hambúrguer com talheres","Um professor a fazer TikToks","Um churrasco debaixo de chuva","Uma cadeira reservada com uma toalha","Um vizinho a pedir açúcar pela quinta vez","Um carro estacionado em três lugares","Um tapete de entrada passivo-agressivo","Uma avó a mandar áudios de madrugada","Um grupo de corrida que só vai ao café","Uma bola de Berlim cheia de ar","Um taxista a cantar ópera","Um sofá transportado num Clio","Um capacete cheio de autocolantes","Uma festa surpresa para a pessoa errada","Um amigo que traz a guitarra sem ser convidado","Uma máquina de moedas que só aceita notas","Um treinador a gritar com a televisão","Um jantar romântico no drive-through","Uma francesinha vegetariana em julgamento","Um frigorífico cheio de molhos","Uma reunião de família sobre heranças","Um concurso de desculpas","Uma encomenda de 200 meias","Um cartão de cidadão na máquina de lavar","Um cão que rouba meias","Uma aula de dança no estacionamento","Um tio com um drone","Uma caixa de ferramentas sem ferramentas","Um fato de banho no escritório","Uma playlist de elevador","Um influencer de obras públicas","Um café com espuma de três centímetros","Uma discussão sobre quem paga a portagem","Um pacote de batatas aberto ao contrário","Uma festa de espuma no quintal","Um vizinho a vender limões","Um almoço pago com cupões","Uma fotografia com o dedo na lente","Um amigo que leva marmita ao restaurante","Um campeonato de sestas"]},"packs":{"adult":{"name":"+18","prompts":["A noite acabou com ___.","O pior momento para mandar uma nude é durante ___.","A minha vida sexual parece ___.","O meu ex deixou-me por causa de ___.","A ressaca de domingo trouxe ___.","O segredo do meu Tinder é ___.","O vizinho ouviu ___.","A despedida de solteiro terminou com ___.","O meu fetiche mais estranho é ___.","A pior frase depois do sexo é ___."],"answers":["Um preservativo fora de prazo","Uma ressaca com direito a certificado","Um orgasmo fingido com sotaque do Norte","Um vibrador sem pilhas","Uma mensagem picante enviada ao chefe","Um encontro com o meu ex e a minha mãe","Um striptease de meias","Uma garrafa de vinho e péssimas decisões","Um motel com avaliação de uma estrela","Uma chamada da mãe no pior momento","Um gemido confundido com um espirro","Uma cama que range mais que um trator","Uma fotografia íntima no grupo errado","Um Tinder sem fotografias recentes","Uma discussão sobre quem fica com o cobertor","Um beijo com sabor a alho","Um pedido de desculpas às quatro da manhã","Um date pago com vales de refeição","Um preservativo comprado pelo pai","Uma conversa sobre impostos na cama","Uma bebedeira monumental","Um ex com saudades às três da manhã","Uma promessa de nunca mais beber","Uma cueca esquecida no sofá","Uma declaração de amor ao kebab","Um dildo usado como pisa-papéis","Um flirt com o empregado do bar","Uma tatuagem feita numa noite de merda","Um casamento por engano","Uma vergonha do caralho"]},"dark":{"name":"Humor negro","prompts":["No meu funeral quero ___.","O fantasma da casa tem medo de ___.","A última coisa que esperava ver no cemitério era ___.","O apocalipse começou com ___.","A minha lápide vai mencionar ___.","O inferno tem uma sala reservada para ___.","O meu testamento deixa à família ___.","A morte chegou atrasada por causa de ___.","O fim do mundo foi adiado devido a ___.","O meu último desejo é ___."],"answers":["Um caixão com Bluetooth","Uma urna com pontos do Continente","Um fantasma a pagar renda","Um funeral com karaoke","Um esqueleto com dores nas costas","Uma herança de três cêntimos","Um apocalipse em horário pós-laboral","Um vampiro com anemia","Uma lápide com publicidade","Um zombie a pedir baixa médica","Uma sessão espírita por Zoom","Um enterro com dress code","Uma ambulância presa numa rotunda","Um cemitério com estacionamento pago","Um demónio em período experimental","Uma maldição com garantia de dois anos","Um velório com buffet","Um fantasma que não sabe assustar","Um caixão em segunda mão","Um exorcismo com fatura","Um anjo da guarda em greve","Um testamento escrito num guardanapo","Uma crise existencial no multibanco","Um esqueleto a fazer Pilates","Uma múmia com alergia ao pó","Um funeral transmitido em direto","Uma morte anunciada pelo correio","Um apocalipse patrocinado","Um túmulo com campainha","Um inferno sem Wi-Fi"]},"filter":{"name":"Sem filtro","prompts":["O racista do café ficou indignado com ___.","O especialista em teorias da conspiração descobriu ___.","A reunião dos preconceituosos acabou com ___.","O meu tio diz que não é racista mas tem medo de ___.","A solução do político para a intolerância foi ___.","O algoritmo decidiu cancelar ___.","O debate sobre liberdade de expressão descambou para ___.","O nacionalista mais confuso do país defende ___.","A minha opinião não solicitada vale ___.","O guru da internet vende ___."],"answers":["Um racista que falha um teste de geografia","Um diploma em opiniões não solicitadas","Um preconceito comprado em promoção","Um nacionalista que só usa produtos importados","Um comentário apagado pela própria mãe","Uma teoria da conspiração sobre tremoços","Um curso de tolerância para intolerantes","Um algoritmo com complexo de superioridade","Um tio que confunde factos com áudios","Uma guerra cultural sobre o pão com manteiga","Um especialista em tudo sem ler nada","Um discurso de ódio contra a própria torradeira","Um influencer que se autocancela","Uma bandeira feita na fábrica que ele boicota","Um debate moderado por uma sardinha","Um pedido de desculpas escrito pelo advogado","Um preconceito com certificado de autenticidade","Um político a discutir com um espelho","Um comentário com quinze erros ortográficos","Uma fronteira desenhada num guardanapo","Um boicote que dura até à próxima promoção","Um patriota que não sabe o hino","Uma discussão sobre quem inventou o arroz","Um guru com doutoramento em Facebook","Um tio a declarar guerra ao corretor automático","Uma opinião baseada num vídeo de oito segundos","Um comité de fiscalização de piadas","Um extremista a discutir com o GPS","Uma manifestação contra a própria sombra","Um manual de hipocrisia ilustrado"]},"tugas":{"name":"Tugas Premium","prompts":["O presidente da junta gastou o orçamento em ___.","O segredo do sucesso da tasca é ___.","A festa da aldeia foi cancelada devido a ___.","O meu mecânico encontrou ___.","O verdadeiro campeão da Liga é ___.","A minha avó esconde no armário ___.","O emigrante trouxe de França ___.","A nova tradição portuguesa é ___.","O motivo da fila na A4 é ___.","O casamento mais tuga de sempre teve ___."],"answers":["Um Ibiza com 400 cavalos imaginários","Um churrasco no estacionamento do Pingo Doce","Um tio a cantar o hino do clube","Uma francesinha com molho de lágrimas","Um orçamento municipal em minis","Uma motorizada com escape de foguete","Um padre a pedir MB Way","Um casamento com leitão às seis da manhã","Um fiscal a beber um fino","Uma rotunda inaugurada três vezes","Um emigrante com matrícula francesa e chinelos","Um primo que conhece o presidente da junta","Uma tasca com estrela Michelin imaginária","Um DJ de romaria com ego de Ibiza","Uma bifana com mais gordura que carne","Um autarca a cortar uma fita invisível","Uma festa com fogo de artifício às oito da manhã","Um treinador de bancada com contrato vitalício","Um saco de batatas da horta da avó","Um carro rebaixado preso numa lomba","Um café que serve terapia gratuita","Uma discussão sobre o melhor molho de francesinha","Um vizinho a lavar o carro à chuva","Uma excursão a Fátima com karaoke","Um senhor a fiscalizar obras sem ser contratado","Uma multa paga em tremoços","Um leitão com direito a lugar de honra","Uma caixa de minis no batizado","Um almoço de domingo que acaba na segunda","Um orçamento de oficina escrito a lápis"]}}}$catalog$::jsonb;
begin
 if me is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 select b.* into l from be_internal.lobbies b join be_internal.seats t on t.lobby=b.id
 where t.player=me and b.game='cartas-contra-tugas' and b.expires>now() for update of b;
 if l.id is null then return '{"error":"room"}';end if;
 select array_agg(t.player order by t.player),array_agg(m.nickname order by t.player) into ids,names
 from be_internal.seats t join be_internal.members m on m.id=t.player where t.lobby=l.id;
 n:=cardinality(ids);ix:=array_position(ids,me);
 select * into s from be_internal.cards_rounds where lobby=l.id;
 if s.lobby is null or s.roster is distinct from ids then
  delete from be_internal.cards_rounds where lobby=l.id;
  insert into be_internal.cards_rounds(lobby,roster,scores,packs) values(l.id,ids,array_fill(0,array[n]),coalesce(s.packs,'{}')) returning * into s;
 end if;
 if op='packs' and l.owner_id=me and s.phase='lobby' then
  if jsonb_typeof(payload->'packs') is distinct from 'array' or jsonb_array_length(payload->'packs')>4 then return '{"error":"packs"}';end if;
  select coalesce(array_agg(distinct k),'{}') into s.packs from jsonb_array_elements_text(payload->'packs') k;
  if exists(select from unnest(s.packs) k where not (catalog->'packs' ? k)) then return '{"error":"packs"}';end if;
 elsif op in ('start','restart','next') then
  if l.owner_id<>me or n not between 3 and 10 or s.phase<>(case op when 'start' then 'lobby' when 'restart' then 'finished' else 'result' end) then return '{"error":"phase"}';end if;
  if op<>'next' then
   s.all_answers:=array(select distinct x from jsonb_array_elements_text(catalog#>'{base,answers}') x);
   s.all_questions:=array(select distinct x from jsonb_array_elements_text(catalog#>'{base,prompts}') x);
   foreach p in array s.packs loop
    s.all_answers:=s.all_answers||array(select x from jsonb_array_elements_text(catalog->'packs'->p->'answers') x);
    s.all_questions:=s.all_questions||array(select x from jsonb_array_elements_text(catalog->'packs'->p->'prompts') x);
   end loop;
   s.deck:=array(select x from (select distinct x from unnest(s.all_answers) x) d order by random());
   s.questions:=array(select x from (select distinct x from unnest(s.all_questions) x) d order by random());
   s.hands:='{}';s.scores:=array_fill(0,array[n]);s.round_no:=0;s.judge:=0;s.match_id:=gen_random_uuid();
   for i in 1..n loop
    s.hands:=s.hands||jsonb_build_object(ids[i]::text,to_jsonb(s.deck[1:7]));s.deck:=s.deck[8:];
   end loop;
  end if;
  s.round_no:=s.round_no+1;s.judge:=s.judge%n+1;
  if cardinality(s.questions)=0 then s.questions:=array(select x from unnest(s.all_questions) x order by random());end if;
  s.prompt:=s.questions[1];s.questions:=s.questions[2:];s.entries:='[]';s.result:=null;s.phase:='submit';
 elsif op='submit' and s.phase='submit' and ix<>s.judge and not exists(select from jsonb_array_elements(s.entries) e where e->>'owner'=me::text) then
  hand:=array(select x from jsonb_array_elements_text(s.hands->me::text) x);
  if card is null or not card=any(hand) then return '{"error":"card"}';end if;
  hand:=array_remove(hand,card);
  s.entries:=s.entries||jsonb_build_array(jsonb_build_object('id',gen_random_uuid()::text,'owner',me,'text',card));
  s.hands:=jsonb_set(s.hands,array[me::text],to_jsonb(hand));
  if cardinality(s.deck)=0 then
    s.deck:=array(select x from (select distinct x from unnest(s.all_answers) x) d
    where not exists(select from jsonb_each(s.hands) h where h.value ? x)
    and not exists(select from jsonb_array_elements(s.entries) e where e->>'text'=x) order by random());
  end if;
  s.hands:=jsonb_set(s.hands,array[me::text],to_jsonb(hand||s.deck[1]));s.deck:=s.deck[2:];
  if jsonb_array_length(s.entries)=n-1 then
    select jsonb_agg(e order by random()) into s.entries from jsonb_array_elements(s.entries) e;
    s.phase:='judge';
  end if;
 elsif op='pick' and s.phase='judge' and ix=s.judge then
  select e into chosen from jsonb_array_elements(s.entries) e where e->>'id'=card;
  if chosen is null then return '{"error":"card"}';end if;
  winner:=array_position(ids,(chosen->>'owner')::uuid);s.scores[winner]:=s.scores[winner]+1;
  s.result:=jsonb_build_object('name',names[winner],'text',chosen->>'text');
  s.phase:=case when s.scores[winner]>=5 then 'finished' else 'result' end;
  if s.phase='finished' then
   insert into be_internal.matches(player,game,match_id,result) select ids[i],'cartas-contra-tugas',s.match_id,case when i=winner then 'Vitória' else 'Derrota' end from generate_series(1,n) i on conflict do nothing;
   insert into public.be_progress(user_id,game_slug,xp) select u,'cartas-contra-tugas',0 from unnest(ids) u on conflict do nothing;
  end if;
 elsif op<>'state' then return '{"error":"phase"}';end if;
 if op<>'state' then
  update be_internal.cards_rounds set phase=s.phase,packs=s.packs,scores=s.scores,hands=s.hands,deck=s.deck,questions=s.questions,all_answers=s.all_answers,all_questions=s.all_questions,round_no=s.round_no,judge=s.judge,prompt=s.prompt,entries=s.entries,result=s.result,match_id=s.match_id where lobby=l.id;
 end if;
 return jsonb_build_object('code',l.pin,'hostId',l.owner_id,'host',l.owner_id=me,'me',me,'phase',s.phase,'round',s.round_no,'packs',s.packs,'judgeId',ids[s.judge],'prompt',s.prompt,
 'players',(select jsonb_agg(jsonb_build_object('id',ids[i],'name',names[i],'score',s.scores[i],'submitted',exists(select from jsonb_array_elements(s.entries) e where e->>'owner'=ids[i]::text)) order by i) from generate_series(1,n) i),
 'hand',case when s.phase='submit' and ix<>s.judge and not exists(select from jsonb_array_elements(s.entries) e where e->>'owner'=me::text) then (select jsonb_agg(jsonb_build_object('id',x,'text',x)) from jsonb_array_elements_text(s.hands->me::text) x) else '[]'::jsonb end,
 'entries',case when s.phase='judge' and ix=s.judge then (select jsonb_agg(e-'owner') from jsonb_array_elements(s.entries) e) else '[]'::jsonb end,
 'result',s.result);
end $$;
revoke all on function public.be_cards(text,jsonb) from public,anon;
grant execute on function public.be_cards(text,jsonb) to authenticated;
CREATE OR REPLACE FUNCTION public.be_party(action text DEFAULT 'read'::text, data jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare me uuid:=auth.uid(); rid uuid; target uuid; host uuid; dest uuid; code text;
begin
 if me is null or (auth.jwt()->>'is_anonymous') is distinct from 'false' then raise exception 'account_required'; end if;
 perform 1 from be_internal.members where id=me for update;
 if not found then raise exception 'profile_required'; end if;
 if action<>'read' then
  delete from be_internal.lobbies where expires<=now();
 end if;
 select l.id,l.owner_id into rid,host from be_internal.lobbies l join be_internal.seats s on s.lobby=l.id where s.player=me and l.expires>now() for update of l;
 if action='cover' then
  if data->>'value' in ('sapphire','violet','ice','graphite') then update be_internal.members set cover=data->>'value' where id=me; end if;
 elsif action='leave' then
  if host=me then delete from be_internal.lobbies where id=rid; else delete from be_internal.seats where player=me; end if;
  rid:=null;
 elsif action in ('create','join','invite') then
  update be_internal.members set lobby_action=clock_timestamp() where id=me and (lobby_action is null or lobby_action<clock_timestamp()-interval '2 seconds');
  if not found then return '{"error":"slow"}'; end if;
  if action='join' then
   if rid is not null then return '{"error":"occupied"}'; end if;
   select l.id into dest from be_internal.lobbies l where l.expires>now() and
   (l.pin=upper(trim(data->>'pin')) or (l.id::text=data->>'room' and exists(select from public.be_notices n where n.recipient=me and n.link=l.id and n.kind='room'))) for update;
   if dest is null or (select count(*) from be_internal.seats where lobby=dest)>=(case when (select game from be_internal.lobbies where id=dest)='cartas-contra-tugas' then 10 else 12 end) then return '{"error":"invalid"}'; end if;
   insert into be_internal.seats values(me,dest);rid:=dest;
  else
   if action='invite' then
    select m.id into target from be_internal.members m join be_internal.links f on f.accepted and me in(f.sender,f.recipient) and m.id in(f.sender,f.recipient)
    where m.id<>me and m.invites and m.id::text=data->>'person';
    if target is null or exists(select from public.be_notices where recipient=target and kind='room' and created_at>now()-interval '1 minute' and link=rid) then return '{"error":"invite"}';end if;
   end if;
   if rid is null then
    insert into be_internal.lobbies(owner_id) values(me) returning id into rid;
    insert into be_internal.seats values(me,rid);
   end if;
   if target is not null then
    if host is not null and host<>me then return '{"error":"host"}';end if;
    insert into public.be_notices(recipient,kind,link) values(target,'room',rid);
   end if;
  end if;
 elsif action='game' then
  if host is distinct from me then return '{"error":"host"}'; end if;
  select slug into code from public.be_games where released and slug=data->>'game';
  if code is null then return '{"error":"invalid"}';end if;
  if code='cartas-contra-tugas' and (select count(*) from be_internal.seats where lobby=rid)>10 then return '{"error":"invalid"}';end if;
  if code is distinct from (select game from be_internal.lobbies where id=rid) then
   delete from be_internal.cards_rounds where lobby=rid;
  end if;
  update be_internal.lobbies set game=code where id=rid;
 elsif action<>'read' then raise exception 'bad_action';
 end if;
 return jsonb_build_object('room',(select jsonb_build_object('pin',l.pin,'owner',l.owner_id=me,'expires',l.expires,'game',l.game,
 'names',(select jsonb_agg(m.nickname order by (m.id=l.owner_id) desc,m.nickname) from be_internal.seats s join be_internal.members m on m.id=s.player where s.lobby=rid)) from be_internal.lobbies l where l.id=rid),
 'history',(select jsonb_agg(h) from (select g.title,m.result,m.finished from be_internal.matches m join public.be_games g on g.slug=m.game and g.released where m.player=me order by m.finished desc limit 30) h),
 'catalog',(select jsonb_agg(jsonb_build_object('slug',slug,'title',title) order by title) from public.be_games where released),
 'rare',(select jsonb_agg(a.title) from public.be_unlocks u join public.be_achievements a using(game_slug,code) join public.be_games g on g.slug=u.game_slug where u.user_id=me and g.released and (select count(*) from public.be_progress where game_slug=g.slug)>=10 and (select count(*) from public.be_unlocks x where x.game_slug=g.slug and x.code=u.code)*10<=(select count(*) from public.be_progress where game_slug=g.slug)));
end $function$
;

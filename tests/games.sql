begin;
do $$
declare people uuid[]:=array[gen_random_uuid(),gen_random_uuid(),gen_random_uuid()]; x uuid; room uuid; res jsonb; ans text[]:=string_to_array('ABRIR ACASO AGORA AMIGO AREIA ARROZ BAILE BANCO BARCO BEIJO BOLSA BRASA BRISA CAIXA CALMA CAMPO CANTO CARRO CARTA CASAL CAUSA CHAVE CHUVA CINCO CLARO CLIMA COBRA COLAR COMER CONTA CORAL CORDA CORPO CORTE COSTA COURO CREME CRIME CULPA CURSO DANCA DENTE DIETA DRAMA FAROL FESTA FILHO FILME FLORA FOLHA FONTE FORMA FORTE FRASE FRUTA FUNDO GARRA GEADA GLOBO GOLPE GOSTO GRUPO HOTEL HUMOR IDEIA IGUAL IRMAO JOGAR JOVEM JUSTO LAPIS LARGO LEITE LENDA LETRA LINDA LINHA LIVRO LUGAR LUVAS MAGIA MAIOR MANGA MARCA MASSA MEDIA MENOR METAL METRO MILHO MINHA MOEDA MOLHO MONTE MORAL MORTE MOSCA MOTOR MUNDO MUSEU NARIZ NAVIO NEVOA NINHO NOITE NORTE NUVEM OESTE OLHAR OMBRO ORDEM OSSOS OUTRO OUVIR PALCO PALHA PALMA PAPEL PARTE PASTA PAUSA PEDAL PEDRA PEITO PEIXE PENTE PERNA PERTO PILHA PINHO PISTA PLANO POBRE POEMA POLVO POMAR PONTA PONTE PONTO PORCO PORTA PORTO POSTO PRACA PRAIA PRATA PRATO PRAZO PRECO PREGO PRETO PROSA PROVA PULSO QUASE QUEDA RAIVA RAMPA RAPAZ RAZAO REGRA REINO RELVA RENDA RESTO RITMO ROCHA ROSAS ROSTO ROUPA SAIDA SALDO SALTO SAUDE SELVA SENHA SERIE SERRA SIGLA SINAL SITIO SOLAR SONHO SORTE SUAVE SURDO SUSTO TABUA TALHO TARDE TEIMA TELHA TEMPO TENIS TERMO TERRA TESTE TEXTO TIGRE TINTA TOQUE TORRE TORTA TOTAL TRAMA TREVO TRIGO TROCA TRONO TRUTA TURMA TURNO UNIAO UNICO VALOR VELHA VENTO VERDE VERSO VIDRO VIGIA VINHO VINTE VIRAR VISTA VIVER VOCAL VOLTA ZEBRA',' '); d date:=(now() at time zone 'Europe/Lisbon')::date;
begin
 foreach x in array people loop
 insert into auth.users(id) values(x);insert into public.be_profiles(user_id) values(x);insert into be_internal.members(id,nickname) values(x,x::text::varchar(8));
 end loop;
 insert into be_internal.lobbies(owner_id,game) values(people[1],'impostor') returning id into room;
 insert into be_internal.seats select u,room from unnest(people) u;
 for i in 1..3 loop
 perform set_config('request.jwt.claims',jsonb_build_object('sub',people[i],'is_anonymous',false)::text,true);
 res:=public.be_impostor(case when i=1 then 'start' else 'state' end);
 if res->>'word' is null or res ? 'result' then raise exception 'private reveal';end if;
 if public.be_impostor('ready') ? 'word' then raise exception 'hidden';end if;
 end loop;
 if public.be_impostor('votePhase')->>'error' is null then raise exception 'host';end if;
 for i in 1..3 loop
 perform set_config('request.jwt.claims',jsonb_build_object('sub',people[i],'is_anonymous',false)::text,true);
 if i=1 then perform public.be_impostor('votePhase');end if;
 res:=public.be_impostor('vote',people[1+i%3]);
 if i<3 and res ? 'result' then raise exception 'early';end if;
 end loop;
 if res#>>'{result,tie}' is distinct from 'true' then raise exception 'result';end if;
 if not public.be_daily(d,array[ans[1+(d-date '1970-01-01')%cardinality(ans)]]) then raise exception 'daily';end if;
 if public.be_daily(d,array['00000']) then raise exception 'invalid';end if;
 if (select count(*) from be_internal.matches where player=any(people))<>4 then raise exception 'history';end if;
end $$;
rollback;

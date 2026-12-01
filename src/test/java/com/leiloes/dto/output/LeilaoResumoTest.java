package com.leiloes.dto.output;

import com.leiloes.domain.enums.TipoLeilao;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class LeilaoResumoTest {

    private static final BigDecimal MAIOR_LANCE = new BigDecimal("7100.00");

    private static LeilaoResumo resumo(TipoLeilao tipo, LocalDateTime inicio, LocalDateTime termino, BigDecimal maiorLance) {
        return new LeilaoResumo(1L, tipo, "Lote", new BigDecimal("6000.00"), "Leiloeiro",
                inicio, termino, maiorLance == null ? 0 : 1, maiorLance);
    }

    private static LeilaoResumo emAndamento(TipoLeilao tipo) {
        LocalDateTime agora = LocalDateTime.now();
        return resumo(tipo, agora.minusDays(1), agora.plusDays(1), MAIOR_LANCE);
    }

    private static LeilaoResumo encerrado(TipoLeilao tipo) {
        LocalDateTime agora = LocalDateTime.now();
        return resumo(tipo, agora.minusDays(3), agora.minusDays(1), MAIOR_LANCE);
    }

    @Test
    void abertoEmAndamentoMostraMaiorLance() {
        assertThat(emAndamento(TipoLeilao.ABERTO).maiorLanceVisivel()).isEqualByComparingTo(MAIOR_LANCE);
    }

    @Test
    void fechadoEmAndamentoEscondeMaiorLance() {
        assertThat(emAndamento(TipoLeilao.FECHADO).maiorLanceVisivel()).isNull();
    }

    @Test
    void fechadoEncerradoRevelaMaiorLance() {
        assertThat(encerrado(TipoLeilao.FECHADO).maiorLanceVisivel()).isEqualByComparingTo(MAIOR_LANCE);
    }

    @Test
    void semLancesRetornaNulo() {
        LocalDateTime agora = LocalDateTime.now();
        assertThat(resumo(TipoLeilao.ABERTO, agora.minusDays(1), agora.plusDays(1), null).maiorLanceVisivel()).isNull();
    }
}

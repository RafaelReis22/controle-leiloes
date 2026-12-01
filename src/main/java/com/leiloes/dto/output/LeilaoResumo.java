package com.leiloes.dto.output;

import com.leiloes.domain.enums.StatusLeilao;
import com.leiloes.domain.enums.TipoLeilao;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record LeilaoResumo(
    Long id,
    TipoLeilao tipo,
    String descricaoLote,
    BigDecimal precoMinimo,
    String nomeResponsavel,
    LocalDateTime dataInicio,
    LocalDateTime dataTermino,
    long totalLances,
    BigDecimal maiorLance
) {
    public StatusLeilao status() {
        LocalDateTime agora = LocalDateTime.now();
        if (agora.isAfter(dataTermino))  return StatusLeilao.ENCERRADO;
        if (!agora.isBefore(dataInicio)) return StatusLeilao.EM_ANDAMENTO;
        return StatusLeilao.AGUARDANDO;
    }

    /**
     * Maior lance que pode aparecer na listagem. Em leilões FECHADOS os lances
     * são secretos até o encerramento (mesma regra do LeilaoService.buscarDetalhe),
     * então o valor só é exposto quando o leilão é ABERTO ou já terminou.
     * Retorna null quando não há lance ou quando ele ainda é secreto.
     */
    public BigDecimal maiorLanceVisivel() {
        if (tipo == TipoLeilao.FECHADO && status() != StatusLeilao.ENCERRADO) {
            return null;
        }
        return maiorLance;
    }
}

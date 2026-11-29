#include <stdio.h>
#include <orbis/libkernel.h>

/* Programa nativo minimo: serve de "casca" do .pkg.
   Os arquivos do app web (index.html, css, js, libs) vao dentro do pacote
   e ficam em /app0/assets/app quando o pacote esta instalado. */
int main(void) {
    printf("Relatorio de Servico - Vagabundo Games\n");
    printf("Arquivos do app web: /app0/assets/app\n");
    sceKernelUsleep(5 * 1000 * 1000);
    return 0;
}

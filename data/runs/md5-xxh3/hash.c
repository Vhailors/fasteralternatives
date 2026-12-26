/* Fingerprints 100 KB that sit in the processor's cache, again and again for a second, and prints GB per second:
   first MD5, then XXH3 with AVX2. */
#define XXH_INLINE_ALL
#include "xxhash.h"
#include <openssl/evp.h>
#include <openssl/opensslv.h>
#include <stdio.h>
#include <time.h>

enum { SIZE = 100 * 1000 };
static unsigned char data[SIZE], digest[16];

static double now(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec + t.tv_nsec / 1e9;
}

int main(void) {
  unsigned long long mix = 1, rounds = 0;
  for (int i = 0; i < SIZE; i++) data[i] = (unsigned char)(i * 2654435761u >> 24);
  EVP_MD *md5 = EVP_MD_fetch(NULL, "MD5", NULL);
  EVP_MD_CTX *context = EVP_MD_CTX_new();
  double start = now(), end;
  do {
    for (int i = 0; i < 100; i++) {
      data[0] = (unsigned char)mix;
      EVP_DigestInit_ex(context, md5, NULL);
      EVP_DigestUpdate(context, data, SIZE);
      EVP_DigestFinal_ex(context, digest, NULL);
      mix += digest[0];
    }
    rounds += 100;
  } while ((end = now()) - start < 1);
  printf("%.4f ", rounds * (double)SIZE / (end - start) / 1e9);
  rounds = 0;
  start = now();
  do {
    for (int i = 0; i < 10000; i++) {
      data[0] = (unsigned char)mix;
      mix += XXH3_64bits(data, SIZE);
    }
    rounds += 10000;
  } while ((end = now()) - start < 1);
  printf("%.4f\n", rounds * (double)SIZE / (end - start) / 1e9);
  fprintf(stderr, "%s, XXH_VECTOR %d, %llu\n", OPENSSL_VERSION_TEXT, XXH_VECTOR, mix);
}
